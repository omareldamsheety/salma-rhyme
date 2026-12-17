import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse, norm, spell, endingFeatures, matchesText, buildDictionary } from '../src/rhyme.js';

const sounds = (word, mode) => endingFeatures(parse(word).a, mode);
const suffix = (word, query) => {
  const [entry] = buildDictionary([[word, 1, 0, 0]]);
  const q = parse(query);
  return matchesText(entry, q, norm(q.a), 'stop');
};

test('written endings are not necessarily rhymes', () => {
  assert.equal(suffix('هَدِيَّة', 'ـية'), true);
  assert.equal(suffix('بِدَايَة', 'ـية'), true);
  assert.equal(suffix('هَدِيَّة', 'ـِيَّة'), true);
  assert.equal(suffix('بِدَايَة', 'ـِيَّة'), false);
  assert.notEqual(sounds('هَدِيَّة').key, sounds('بِدَايَة').key);
  assert.equal(sounds('هَدِيَّة').wasl, 'H');
});

test('rawi, ridf, pause and recited wasl are distinct', () => {
  assert.equal(sounds('سَرَابْ').key, sounds('عِتَابْ').key);
  assert.equal(sounds('سَرَابْ').rawi, 'ب');
  assert.equal(sounds('سَرَابْ').pre, 'La');
  assert.equal(sounds('سَرَابِ', 'i').wasl, 'I');
  assert.equal(sounds('سَرَابِ', 'i').final, 'i');
  assert.notEqual(sounds('سَرَابِ', 'i').key, sounds('سَرَابْ').key);
  assert.equal(sounds('كِتَابٌ').key, sounds('سَرَابْ').key);
  assert.equal(sounds('طَرِيقًا').wasl, 'A');
  assert.equal(sounds('طَرِيقًا').rawi, 'ق');
});

test('hamza and alif variants normalize without losing written spelling', () => {
  assert.equal(sounds('قَارِئ').key, sounds('قَارِء').key);
  assert.equal(sounds('قَارِئ').founded, true);
  assert.equal(norm(parse('آ').a), 'ءا');
  assert.equal(sounds('مُوسَى').key, sounds('مُوسَا').key);
  assert.equal(spell('مُوسَى'), 'موسى');
  assert.equal(suffix('خَطَأ', 'ـاء'), false);
});

test('unvowelled forms can remain ambiguous; shadda matters', () => {
  assert.equal(sounds('قلب').unknown, true);
  assert.notEqual(sounds('حُبّ').key, sounds('حُبْ').key);
});

const data = JSON.parse(readFileSync(new URL('../data/dictionary.json', import.meta.url), 'utf8'));
test('dictionary has expected size and valid data', () => {
  assert.equal(data.length, 34112);
  assert.equal(new Set(data.map(row => spell(row[0]))).size, 26637);
  assert.equal(new Set(data.map(row => row[0])).size, data.length);
  assert.ok(data.every(([form, ...ranks]) => typeof form === 'string' && form.length > 0 && ranks.length === 3 && ranks.every(n => Number.isSafeInteger(n) && n >= 0)));
});

test('default suffix queries preserve original word and form counts', () => {
  const records = buildDictionary(data);
  for (const [query, words, forms] of [['ـية',782,873],['ـون',595,664],['ـان',424,513],['ـار',308,366]]) {
    const q = parse(query);
    const subset = records.filter(entry => entry.c < 2 && matchesText(entry, q, norm(q.a), 'stop'));
    assert.equal(new Set(subset.map(w => w.s)).size, words, query);
    assert.equal(subset.length, forms, query);
  }
});

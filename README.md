# معجم سلمى للقوافي | Salma Rhyme Dictionary

[العربي](#العربي) · [English](#english) · [نسخة الأوفلاين / Offline edition](salma-offline.html)

## العربي

لما تدور على قافية بآخر حرفين بس، ممكن تلاقي كلمات شكلها واحد وجرسها مختلف. «هَدِيَّة» و«بِدَايَة» مثلاً آخرهم «ـية» كتابة، لكن مش نفس القافية.

- اكتب «ـار» أو «ـان» أو «ـية» للبحث بالنهاية المكتوبة. المعجم يقسّم النتائج حسب الروي وحركته، والردف أو حركة ما قبله، والوصل. ويميّز الشدّة والتأسيس لما التشكيل يسمح.
- اختار «صوت كلمة مثال» وجرّب «سَرَابْ» عشان تدور بالجرس. لو التشكيل مش كفاية، المعجم هيوضح إنه رجع للمطابقة الكتابية.
- فيه ٢٦٬٦٣٧ هجاء مختلفاً في ٣٤٬١١٢ صيغة قبل الفلترة. تقدر تضيّق النتائج بالطول والشيوع، وتضمّ الأعلام، وتبحث داخل النتائج أو تكبّر الخط.

الجرس تقدير، خصوصاً لو التشكيل ناقص. المعجم مش بيحدّد الوزن أو البحر، ومش بيعرب البيت. الشيوع تقريبي من ترجمات أفلام ومسلسلات، مش من مدوّنة شعرية.

**من غير نت:** نزّل `salma-offline.html` وافتحه في متصفح يشغّل JavaScript. ما فيش طلبات خارجية للبحث. `index.html` نسخة الويب وتحتاج خادم ملفات؛ ما تفتحهاش بالنقر المزدوج لو عايز نسخة الأوفلاين.

**المصادر والترخيص:** الكلمات من ويكاموس الإنجليزي عبر Kaikki / Wiktextract، والشيوع من FrequencyWords، قائمة العربية ٢٠١٨. الكود الأصلي بترخيص [MIT](LICENSE)، والبيانات المنفصلة والمضمّنة بترخيص [CC BY-SA 4.0](data/LICENSE-CC-BY-SA-4.0.txt). راجع [الإسناد والتعديلات](data/ATTRIBUTION.md).

## English

Arabic words can end with the same two letters and still rhyme differently. For example, هَدِيَّة and بِدَايَة share a written ending but have a different sound.

Search for a written ending such as `ـار` or `ـية`, or choose the sample-word mode and enter a vowelled word such as `سَرَابْ`. Results are grouped by *rawī* (rhyme anchor), its vowel, the preceding vowel or *ridf* (a long vowel or glide), and *waṣl* (the sound following the anchor). The model distinguishes gemination and, where vocalization supports it, *taʾsīs*. If the sample is ambiguous, the app tells you it has fallen back to a written suffix.

The dictionary contains **26,637 distinct spellings across 34,112 forms** before filtering. Search within results, filter by length or commonness, include proper names, or make the text bigger.

Rhyme groups are estimates, particularly without vowel marks. The tool does not scan meter or parse grammar. Frequency is a rough ranking based on subtitles, not Arabic poetry.

**Offline:** download `salma-offline.html` and open it in a browser with JavaScript. The standalone file makes no network requests for search. The web edition loads its JSON from the same site. Neither edition sends entered queries anywhere.

**Sources and licenses:** Arabic forms come from English Wiktionary via Kaikki / Wiktextract; commonness uses the FrequencyWords Arabic 2018 list. Original software is [MIT](LICENSE). Dictionary data, including its copy embedded in the offline file, is [CC BY-SA 4.0](data/LICENSE-CC-BY-SA-4.0.txt). See [source credits and modifications](data/ATTRIBUTION.md).

### Run and test locally | التشغيل والتجربة

No dependencies to install. Run `python3 -m http.server 8000` in the project folder to test the web version at `http://localhost:8000`. In Node.js 22 or later:

```sh
npm test                 # rhyme logic and dictionary checks
npm run build            # regenerate salma-offline.html
npm run check:offline    # verify the standalone file matches its sources
```

- `index.html` and `src/`: web interface and rhyme engine.
- `data/`: dictionary JSON and data credits.
- `tests/`: representative rhyme and data regressions.
- `salma-offline.html`: generated standalone edition. Edit the sources and rebuild.

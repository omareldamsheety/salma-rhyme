import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const replace = (text, marker, value) => {
  if (!text.includes(marker)) throw new Error(`Build marker missing: ${marker}`);
  return text.replace(marker, () => value);
};
let html = read('index.html');
const payload = JSON.stringify(JSON.parse(read('data/dictionary.json'))).replaceAll('<', '\\u003c');
const core = read('src/rhyme.js').replace(/^export \{[^\n]+\};\s*$/m, '');
const app = read('src/app.js').replace(/^import [^\n]+\n/m, '').replace('export function start', 'function start');
html = replace(html, '<link rel="stylesheet" href="./src/style.css">', `<style>\n${read('src/style.css')}</style>`);
html = replace(html, '<script type="module" src="./src/main.js"></script>', `<script type="application/json" id="dictionary">${payload}</script>\n<script>\n${core}\n${app}\nstart(JSON.parse(document.getElementById('dictionary').textContent));\n</script>`);
html = replace(html, '<a class="offline" id="download-offline" href="./salma-offline.html" download>نزّل نسخة الأوفلاين</a>', '<span class="offline">يشتغل من غير نت</span>');
html = replace(html, '<p><a href="./data/ATTRIBUTION.md" id="data-attribution">إسناد البيانات وتفاصيل الرخصة</a>.</p>', '');
html = replace(html, 'نسخة الأوفلاين فيها كل الكلمات، وما بتحتاجش نت للبحث. نسخة الويب بتحمّل بياناتها من نفس الموقع، من غير إرسال البحث لأي مكان.', 'الملف نفسه فيه كل الكلمات. الروابط للمراجع بس، وما بتتحمّلش ولا تحتاج نت إلا لو ضغطت عليها.');
html = replace(html, '<!doctype html>', `<!doctype html>\n<!-- Original software: MIT. Embedded dictionary data: CC BY-SA 4.0. See the source credits in the footer.\n\n${read('LICENSE')}-->`);
const output = fileURLToPath(new URL('salma-offline.html', root));
if (process.argv.includes('--check')) {
  if (read('salma-offline.html') !== html) throw new Error('Run npm run build and commit the regenerated offline file.');
} else writeFileSync(output, html);

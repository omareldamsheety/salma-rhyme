import { start } from './app.js';

try {
  const response = await fetch(new URL('../data/dictionary.json', import.meta.url));
  if (!response.ok) throw new Error(`Dictionary: HTTP ${response.status}`);
  start(await response.json());
} catch (error) {
  console.error(error);
  document.getElementById('count').textContent = 'المعجم ما اتحمّلش. حدّث الصفحة، أو نزّل نسخة الأوفلاين من الرابط فوق.';
}

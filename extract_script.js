const fs = require('fs');
const content = fs.readFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', 'utf8');
const scriptMatch = content.match(/<script>([\s\S]*?)<\/script>/);
if (scriptMatch) {
  fs.writeFileSync('src/app_original.js', scriptMatch[1].trim());
  console.log('Got app_original.js');
}

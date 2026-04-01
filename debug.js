const fs = require('fs');
let mainHtml = fs.readFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', 'utf8');

console.log('TOC MATCHES:', mainHtml.match(/<div class="view" id="view-toc">/g)?.length);
console.log('FW MATCHES:', mainHtml.match(/<div class="view" id="view-framework" style="padding:0">/g)?.length);
console.log('OLD FW MATCHES:', mainHtml.match(/<div class="view" id="view-framework">/g)?.length);

console.log('TOC INDEX:', mainHtml.indexOf('<div class="view" id="view-toc">'));
console.log('FW INDEX:', mainHtml.indexOf('<div class="view" id="view-framework" style="padding:0">'));
console.log('OLD FW INDEX:', mainHtml.indexOf('<div class="view" id="view-framework">'));

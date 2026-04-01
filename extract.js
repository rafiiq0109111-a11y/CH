const fs = require('fs');

try {
  const content = fs.readFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', 'utf8');

  // Extract CSS
  const cssMatch = content.match(/<style>([\s\S]*?)<\/style>/);
  if (cssMatch) {
    fs.writeFileSync('public/styles.css', cssMatch[1].trim());
    console.log('Extracted CSS to public/styles.css');
  }

  // Extract JS Data (STAGES & LESSONS)
  // These arrays are defined as const STAGES = [...] and const LESSONS = [...]
  // We can try to regex match the arrays, or even better use a regex to capture them into strings
  const stagesMatch = content.match(/const\s+STAGES\s*=\s*(\[[\s\S]*?\]);\s*const/);
  const lessonsMatch = content.match(/const\s+LESSONS\s*=\s*(\[[\s\S]*?\]);\s/);

  let stages = [];
  let lessons = [];

  if (stagesMatch) {
    try {
        stages = eval(stagesMatch[1]);
        console.log('Parsed STAGES, count: ' + stages.length);
    } catch(e) { console.error('Error eval STAGES:', e.message); }
  } else {
    console.log('STAGES match failed.');
  }

  if (lessonsMatch) {
    try {
        lessons = eval(lessonsMatch[1]);
        console.log('Parsed LESSONS, count: ' + lessons.length);
    } catch(e) { console.error('Error eval LESSONS:', e.message); }
  } else {
     console.log('LESSONS match failed.');
  }

  if (stages.length > 0 && lessons.length > 0) {
      fs.writeFileSync('src/data/courses.json', JSON.stringify({ stages, lessons }, null, 2));
      console.log('Wrote src/data/courses.json successfully!');
  }

  // Next: grab HTML logic
  const htmlMatch = content.match(/<body>([\s\S]*?)<\/body>/);
  if (htmlMatch) {
      let bodyContent = htmlMatch[1];
      // remove the script tag content that we already separated
      bodyContent = bodyContent.replace(/<script>[\s\S]*?<\/script>/, '<script type="module" src="../src/app.js"></script>');
      
      const headContent = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ما لا يسع الكيميائي جهله — المنصة التفاعلية</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@300;400;500;600;700;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
  <link rel="manifest" href="manifest.json">
</head>
<body>
${bodyContent}
</body>
</html>`;
      fs.writeFileSync('public/index.html', headContent.trim());
      console.log('Created public/index.html');
  }

} catch (err) {
  console.error(err);
}

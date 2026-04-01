const fs = require('fs');

try {
    let html = fs.readFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', 'utf8');

    // Replace classes in HTML of view-toc
    let viewTocHtmlMatch = html.match(/<div class="view" id="view-toc">([\s\S]*?)<\!-- FRAMEWORK VIEW -->/);
    if (viewTocHtmlMatch) {
        let viewTocHtml = viewTocHtmlMatch[1];
        viewTocHtml = viewTocHtml.replace(/class="hero"/g, 'class="toc-hero"');
        viewTocHtml = viewTocHtml.replace(/class="hero-label"/g, 'class="toc-hero-label"');
        viewTocHtml = viewTocHtml.replace(/class="hero-title"/g, 'class="toc-hero-title"');
        viewTocHtml = viewTocHtml.replace(/class="hero-sub"/g, 'class="toc-hero-sub"');
        viewTocHtml = viewTocHtml.replace(/class="hero-stats"/g, 'class="toc-hero-stats"');
        viewTocHtml = viewTocHtml.replace(/class="stat"/g, 'class="toc-stat"');
        viewTocHtml = viewTocHtml.replace(/class="stat-num"/g, 'class="toc-stat-num"');
        viewTocHtml = viewTocHtml.replace(/class="stat-label"/g, 'class="toc-stat-label"');
        
        html = html.replace(viewTocHtmlMatch[1], viewTocHtml);
    }

    // Replace classes in CSS by targeting the specific CSS block (/* --- MERGED TOC CSS --- */ down to /* --- MERGED FRAMEWORK CSS --- */)
    // First, let's remove any '#view-toc ' that I added in previous attempts to keep the CSS clean
    html = html.replace(/#view-toc \.hero-sub/g, '.hero-sub');
    html = html.replace(/#view-toc \.hero-stats/g, '.hero-stats');
    html = html.replace(/#view-toc \.stat /g, '.stat '); // note trailing space or {
    html = html.replace(/#view-toc \.stat\{/g, '.stat{');
    html = html.replace(/#view-toc \.stat-num/g, '.stat-num');
    html = html.replace(/#view-toc \.stat-label/g, '.stat-label');
    
    // Ensure we handle generic trailing cases if previous scripts ran
    html = html.replace(/#view-toc \./g, '.'); // Fallback to erase all #view-toc prefixes for clean start
    
    let cssMatch = html.match(/\/\* --- MERGED TOC CSS --- \*\/([\s\S]*?)\/\* --- MERGED FRAMEWORK CSS --- \*\//);
    if(cssMatch) {
        let cssText = cssMatch[1];
        
        // Prefix classes with toc-
        cssText = cssText.replace(/\.hero\s*\{/g, '.toc-hero {');
        cssText = cssText.replace(/\.hero-label\s*\{/g, '.toc-hero-label {');
        cssText = cssText.replace(/\.hero-title\s*\{/g, '.toc-hero-title {');
        cssText = cssText.replace(/\.hero-sub\s*\{/g, '.toc-hero-sub {');
        cssText = cssText.replace(/\.hero-stats\s*\{/g, '.toc-hero-stats {');
        cssText = cssText.replace(/\.stat\s*\{/g, '.toc-stat {');
        cssText = cssText.replace(/\.stat-num\s*\{/g, '.toc-stat-num {');
        cssText = cssText.replace(/\.stat-label\s*\{/g, '.toc-stat-label {');

        // Make text responsive
        cssText = cssText.replace('font-size: 42px;', 'font-size: clamp(28px, 5vw, 42px);');
        
        // Also fix the stage-header for mobile
        cssText = cssText.replace('grid-template-columns: 80px 1fr 1fr;', 'grid-template-columns: minmax(60px, 80px) 1fr;');

        html = html.replace(cssMatch[1], cssText);
    }

    /* Let's also make sure stage-header has mobile friendly wrap */
    let tocCSSmatch2 = html.match(/\/\* --- MERGED TOC CSS --- \*\/([\s\S]*?)\/\* --- MERGED FRAMEWORK CSS --- \*\//);
    if(tocCSSmatch2) {
        let css2 = tocCSSmatch2[1];
        if(!css2.includes('@media (max-width: 768px)')) {
            css2 += `\n
@media (max-width: 768px) {
  .stage-header {
      grid-template-columns: 1fr;
      text-align: center;
      gap: 12px;
  }
  .stage-meta { text-align: center; }
  .toc-hero { padding: 32px 20px 24px; }
  .toc-hero-stats { gap: 16px; }
  .toc-stat-num { font-size: 22px; }
  .toc-hero-title { font-size: 28px; }
}
\n`;
            html = html.replace(tocCSSmatch2[1], css2);
        }
    }

    fs.writeFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', html, 'utf8');

    // Also sync it to _المدمجة
    fs.writeFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة_المدمجة.html', html, 'utf8');

    console.log('Fixed CSS class collisions and mobile responsiveness successfully');
} catch(e) {
    console.error(e);
}

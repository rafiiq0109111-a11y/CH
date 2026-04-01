const fs = require('fs');

try {
    let mainHtml = fs.readFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', 'utf8');
    let fwHtml = fs.readFileSync('training_framework.html', 'utf8');

    // Extract body from training framework
    let bodyMatch = fwHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (!bodyMatch) {
       console.log('No body found in training framework');
       process.exit(1);
    }
    let body = bodyMatch[1];
    
    // Clean up
    body = body.replace(/<nav\b[^>]*>([\s\S]*?)<\/nav>/i, ''); // Strip nav
    body = body.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, ''); // Strip scripts (if any)
    
    // Replace the internal stub in mainHtml
    // The stub starts with `<div class="view" id="view-framework">` and ends before `<!-- PROGRESS VIEW -->` (or whatever the next block is)
    // To be precise:
    const regex = /(<div class="view" id="view-framework">)([\s\S]*?)(?=<\!-- PROGRESS VIEW -->|<\/div>\s*<\!-- end main -->|<\/div>\s*<\/div>\s*<\!-- end app -->)/i;
    
    const match = mainHtml.match(regex);
    if (match) {
        // the match includes the opening div, so we append the body and close it
        // Wait, the lookahead (?=<\!-- PROGRESS VIEW -->) might be after the closing tag of view-framework.
        // Let's use string manipulation to be perfectly safe.
        // We find '<div class="view" id="view-framework">' and the next '<div class="view" id="view-progress">'
        
        const start = mainHtml.indexOf('<div class="view" id="view-framework">');
        const endStr = '<!-- PROGRESS VIEW -->';
        let end = mainHtml.indexOf(endStr);
        if(end === -1) {
            endStr = '<div class="view" id="view-progress">';
            end = mainHtml.indexOf(endStr);
        }
        
        if (start !== -1 && end !== -1) {
            const before = mainHtml.substring(0, start);
            const after = mainHtml.substring(end);
            
            // Reconstruct
            mainHtml = before + '<div class="view" id="view-framework" style="padding:0">\n' + body + '\n</div>\n\n  ' + after;
            
            // Write back to files
            fs.writeFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة.html', mainHtml, 'utf8');
            fs.writeFileSync('ما_لا_يسع_الكيميائي_جهله_المنصة_الكاملة_المدمجة.html', mainHtml, 'utf8');
            console.log('Framework injected successfully!');
        } else {
             console.log('Stub not found exactly');
        }
    } else {
        console.log('regex mismatch');
    }
} catch(e) {
    console.log(e);
}

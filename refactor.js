const fs = require('fs');
const path = require('path');

function walkDir(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            if (!file.includes('node_modules') && !file.includes('.git')) {
                results = results.concat(walkDir(file));
            }
        } else {
            if (file.endsWith('.html') || file.endsWith('.js') || file.endsWith('.css')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walkDir('C:/Users/Admin/Downloads/tramgear');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // Update Links
    content = content.replace(/href="style\.css"/g, 'href="/css/style.css"');
    content = content.replace(/src="cart\.js"/g, 'src="/js/cart.js"');
    content = content.replace(/href="tram-gear\.html"/g, 'href="/"');
    content = content.replace(/href="chuot\.html"/g, 'href="/pages/chuot.html"');
    content = content.replace(/href="ban-phim\.html"/g, 'href="/pages/ban-phim.html"');
    content = content.replace(/href="deals\.html"/g, 'href="/pages/deals.html"');
    content = content.replace(/href="lien-he\.html"/g, 'href="/pages/lien-he.html"');
    
    // Update Images
    content = content.replace(/src="images\//g, 'src="/assets/images/');
    content = content.replace(/'images\//g, "'/assets/images/");
    
    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated: ' + file);
    }
});

const fs = require('fs');

function updateDealsPage(file, gridId) {
    let html = fs.readFileSync(file, 'utf8');
    
    // Find the product grid block
    const gridRegex = /<div class="product-grid">([\s\S]*?)<\/div>\s*<\/section>/;
    const match = html.match(gridRegex);
    if (!match) {
        console.log("Could not find product grid in " + file);
        return;
    }
    
    const newGrid = `<div class="product-grid" id="${gridId}">
    <!-- Products will be fetched from server -->
  </div>
</section>

<script>
  fetch('/api/products')
    .then(r => r.json())
    .then(data => {
      // Filter for items that are on sale (have oldPrice or badge='sale')
      const items = data.filter(p => p.badge === 'sale' || p.oldPrice);
      const grid = document.getElementById('${gridId}');
      
      if (items.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #888;">Hiện chưa có deal nào.</div>';
        return;
      }

      grid.innerHTML = items.map(p => \`
        <div class="product-card" data-id="\${p.id}" data-name="\${p.name}" data-price="\${p.price}" data-icon="\${p.icon}">
          \${p.badge ? \`<span class="badge badge-\${p.badge}">\${p.badge.toUpperCase()}</span>\` : ''}
          <div class="product-icon" \${p.img ? 'style="background:transparent;padding:0;"' : ''}>
            \${p.img 
              ? \`<img src="\${p.img}" alt="\${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'">\` 
              : p.icon}
          </div>
          <div class="product-name">\${p.name}</div>
          <div class="product-sub">\${p.sub}</div>
          <div class="product-footer">
            <div class="product-price">
              \${p.oldPrice ? \`<span class="old-price">\${p.oldPrice.toLocaleString('vi-VN')}₫</span>\` : ''}
              \${p.price.toLocaleString('vi-VN')}₫
            </div>
            <button class="add-btn" title="Thêm vào giỏ">+</button>
          </div>
        </div>
      \`).join('');
      if (window.TramGearCart) TramGearCart.bindEvents();
    });
</script>
`;
    
    html = html.replace(gridRegex, newGrid);
    fs.writeFileSync(file, html, 'utf8');
    console.log("Updated " + file);
}

updateDealsPage('C:/Users/Admin/Downloads/tramgear/pages/deals.html', 'deals-page-grid');

let catalog = [];
let currentBrand = null;

const brandColors = {
  LILIPINK: '#d84e7c',
  YOI: '#4a90a4',
  YAHAD: '#7b5ea7',
  LILIBEAUTY: '#e07a5f',
  CREDIPINK: '#2d5a4a'
};

async function loadCatalog() {
  try {
    const res = await fetch('catalog.json');
    catalog = await res.json();
    renderBrands();
  } catch (e) {
    document.getElementById('brandGrid').innerHTML = '<p>Error cargando el catálogo. Verifica que catalog.json esté en la misma carpeta.</p>';
  }
}

function renderBrands() {
  const brands = {};
  catalog.forEach(item => {
    brands[item.marca] = (brands[item.marca] || 0) + 1;
  });

  const grid = document.getElementById('brandGrid');
  grid.innerHTML = Object.entries(brands)
    .sort((a, b) => b[1] - a[1])
    .map(([marca, count]) => `
      <div class="brand-card" data-brand="${marca}" style="border-top: 4px solid ${brandColors[marca] || '#d84e7c'}">
        <h3>${marca}</h3>
        <div class="count">${count} opciones</div>
      </div>
    `).join('');

  grid.querySelectorAll('.brand-card').forEach(card => {
    card.addEventListener('click', () => selectBrand(card.dataset.brand));
  });
}

function selectBrand(brand) {
  currentBrand = brand;
  document.getElementById('home').classList.remove('active');
  document.getElementById('catalog').classList.add('active');
  document.getElementById('catalogTitle').textContent = brand;
  populateCategoryFilter();
  renderCatalog();
}

function populateCategoryFilter() {
  const items = catalog.filter(i => i.marca === currentBrand);
  const cats = [...new Set(items.map(i => i.categoria))].sort();
  const select = document.getElementById('categoryFilter');
  select.innerHTML = '<option value="">Todas las categorías</option>' +
    cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function renderCatalog() {
  const search = document.getElementById('search').value.toLowerCase();
  const catFilter = document.getElementById('categoryFilter').value;

  let items = catalog.filter(i => i.marca === currentBrand);

  if (catFilter) items = items.filter(i => i.categoria === catFilter);
  if (search) {
    items = items.filter(i =>
      i.codigo.toLowerCase().includes(search) ||
      i.categoria.toLowerCase().includes(search)
    );
  }

  document.getElementById('count').textContent = `${items.length} opciones encontradas`;

  const cards = document.getElementById('cards');
  if (items.length === 0) {
    cards.innerHTML = '<p style="grid-column:1/-1; text-align:center; color:#6b736f; padding:40px;">No hay resultados con ese filtro.</p>';
    return;
  }

  cards.innerHTML = items.map(item => `
    <div class="card" data-codigo="${item.codigo}">
      <div class="card-image">
        <img src="${item.imagen}" alt="${item.codigo}" 
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
             style="width:100%; height:100%; object-fit:cover;">
        <div class="placeholder" style="display:none; width:100%; height:100%; align-items:center; justify-content:center;">
          <div style="text-align:center;">
            <strong>${item.codigo}</strong><br>
            <small>Sin imagen</small>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="code">${item.codigo}</div>
        <div class="categoria">${item.categoria}</div>
        <div class="opcion">Opción ${item.opcion}</div>
      </div>
    </div>
  `).join('');

  cards.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => openDetail(card.dataset.codigo));
  });
}

function openDetail(codigo) {
  const item = catalog.find(i => i.codigo === codigo);
  if (!item) return;

  const body = document.getElementById('detailBody');
  body.innerHTML = `
    <div class="detail-image">
      <img src="${item.imagen}" alt="${item.codigo}"
           onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
           style="width:100%; height:100%; object-fit:contain;">
      <div class="placeholder" style="display:none; width:100%; height:100%; align-items:center; justify-content:center;">
        <div style="text-align:center;">
          <strong style="font-size:1.4rem">${item.codigo}</strong><br>
          <small>Sin imagen</small>
        </div>
      </div>
    </div>
    <div class="detail-info">
      <h3>${item.categoria}</h3>
      <div class="meta">
        <div><strong>Código</strong> <span>${item.codigo}</span></div>
        <div><strong>Marca</strong> <span>${item.marca}</span></div>
        <div><strong>Categoría</strong> <span>${item.categoria}</span></div>
        <div><strong>Opción</strong> <span>${item.opcion}</span></div>
      </div>
    </div>
  `;

  document.getElementById('detail').showModal();
}

// Event listeners
document.getElementById('backBtn').addEventListener('click', () => {
  document.getElementById('catalog').classList.remove('active');
  document.getElementById('home').classList.add('active');
  currentBrand = null;
});

document.getElementById('search').addEventListener('input', renderCatalog);
document.getElementById('categoryFilter').addEventListener('change', renderCatalog);

document.getElementById('closeDetail').addEventListener('click', () => {
  document.getElementById('detail').close();
});

document.getElementById('detail').addEventListener('click', (e) => {
  if (e.target === document.getElementById('detail')) {
    document.getElementById('detail').close();
  }
});

// Start
loadCatalog();

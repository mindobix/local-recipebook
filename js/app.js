/* ============================================================
   app.js — Navigation, rendering, global event wiring, init

   Script load order (index.html):
     1. js/utils.js
     2. js/state.js
     3. js/views/home.js
     4. js/views/detail.js
     5. js/views/form.js
     6. js/views/categories.js
     7. js/backup.js
     8. js/app.js  ← this file
   ============================================================ */

// ── Navigation ────────────────────────────────────────────────

function go(view, id = null) {
  state.view = view;
  if (view === 'detail')     state.detailId  = id;
  if (view === 'form')       state.editingId = id;
  if (view !== 'categories') state.editingId = view === 'form' ? id : state.editingId;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Render ────────────────────────────────────────────────────

function render() {
  renderSidebarCategories();

  const el = document.getElementById('app-content');
  switch (state.view) {
    case 'home':       el.innerHTML = renderHome();                   break;
    case 'detail':     el.innerHTML = renderDetail(state.detailId);   break;
    case 'form':       el.innerHTML = renderForm(state.editingId);
                       attachFormListeners();                         break;
    case 'categories': el.innerHTML = renderCategories();             break;
  }
}

// ── Sidebar ───────────────────────────────────────────────────

function renderSidebarCategories() {
  const container = document.getElementById('sidebar-categories');
  if (!container) return;

  container.innerHTML = state.categories.map(cat => `
    <button class="nav-item${state.category === cat.id ? ' active' : ''}"
      data-category="${cat.id}">
      <span>${cat.emoji}</span> ${esc(cat.name)}
    </button>`).join('');

  container.querySelectorAll('.nav-item[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.category;
      state.view     = 'home';
      render();
    });
  });

  // Keep "All" button in sync
  const allBtn = document.getElementById('nav-all');
  if (allBtn) allBtn.classList.toggle('active', state.category === 'all');

  // Keep "Manage" button in sync
  const manageBtn = document.getElementById('btn-manage-categories');
  if (manageBtn) manageBtn.classList.toggle('active', state.view === 'categories');
}

// ── Global Event Wiring ───────────────────────────────────────

function wireGlobalEvents() {
  // Sidebar toggle
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // "All Recipes" static button
  document.getElementById('nav-all').addEventListener('click', () => {
    state.category = 'all';
    state.view     = 'home';
    render();
  });

  // "Manage Categories" button
  document.getElementById('btn-manage-categories').addEventListener('click', () => {
    go('categories');
  });

  // Dynamic category buttons are wired inside renderSidebarCategories()

  // Backup & Restore
  document.getElementById('btn-export').addEventListener('click', exportData);
  document.getElementById('btn-import-trigger').addEventListener('click', () => {
    document.getElementById('import-input').click();
  });
  document.getElementById('import-input').addEventListener('change', importData);

  // New recipe
  document.getElementById('btn-new').addEventListener('click', () => go('form'));

  // Search
  document.getElementById('search-input').addEventListener('input', e => {
    state.search = e.target.value;
    if (state.view !== 'home') state.view = 'home';
    render();
  });

  // Sort
  document.getElementById('sort-select').addEventListener('change', e => {
    state.sort = e.target.value;
    render();
  });

  // Modal: backdrop click + Escape
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.getElementById('modal-overlay').classList.add('hidden');
  });

  // Open sidebar on wide screens by default
  if (window.innerWidth > 900) {
    document.getElementById('sidebar').classList.add('open');
  }
}

// ── Init ──────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  if (!state.recipes.length) seedSamples();
  wireGlobalEvents();
  render();
});

/* ============================================================
   views/categories.js — Category CRUD management view
   ============================================================ */

const EMOJI_PRESETS = [
  '🌅','🥗','🍽️','🍰','🥨','🥤','🍲','🥙','🍞','🍣',
  '🌮','🍕','🍜','🥘','🧁','🥩','🐟','🥦','🍱','🫕',
  '🥐','🍔','🌯','🫙','🍩','🧆','🥚','🥗','🍤','🎂',
];

// ── Main view ─────────────────────────────────────────────────

function renderCategories() {
  const cats = state.categories;

  return `
    <div class="categories-view">

      <div class="view-header">
        <h1 class="view-title">Categories</h1>
        <span class="recipe-count">${cats.length} categor${cats.length !== 1 ? 'ies' : 'y'}</span>
      </div>

      <!-- Add form -->
      <div class="cat-add-card">
        <h2 class="form-section-title">New Category</h2>
        <div class="cat-form-row">
          <input type="text" id="new-cat-emoji" class="cat-emoji-input"
            placeholder="🍕" maxlength="4" title="Emoji">
          <input type="text" id="new-cat-name"  class="cat-name-input"
            placeholder="Category name…"
            onkeydown="if(event.key==='Enter'){event.preventDefault();addCategory();}">
          <button class="btn btn-primary" onclick="addCategory()">+ Add</button>
        </div>
        <div class="emoji-presets" aria-label="Quick-pick emoji">
          ${EMOJI_PRESETS.map(e =>
            `<button type="button" class="emoji-preset" onclick="pickEmoji('${e}')" title="${e}">${e}</button>`
          ).join('')}
        </div>
      </div>

      <!-- Category list -->
      <div class="cat-list" id="cat-list">
        ${cats.length === 0
          ? `<div class="empty-state" style="padding:48px 0">
               <div class="empty-icon">🏷️</div>
               <h2>No categories yet</h2>
               <p>Add your first category above.</p>
             </div>`
          : cats.map(cat => renderCatRow(cat)).join('')}
      </div>

    </div>`;
}

// ── Row templates ─────────────────────────────────────────────

function renderCatRow(cat) {
  const count = state.recipes.filter(r => (r.categories || []).includes(cat.id)).length;
  return `
    <div class="cat-row" id="cat-row-${cat.id}">
      <span class="cat-row-emoji">${esc(cat.emoji)}</span>
      <span class="cat-row-name">${esc(cat.name)}</span>
      <span class="cat-row-count">${count} recipe${count !== 1 ? 's' : ''}</span>
      <div class="cat-row-actions">
        <button class="btn btn-secondary btn-small" onclick="startEditCat('${cat.id}')">✏️ Edit</button>
        <button class="btn btn-danger-outline btn-small" onclick="confirmDeleteCat('${cat.id}')">🗑 Delete</button>
      </div>
    </div>`;
}

function renderCatRowEdit(cat) {
  return `
    <div class="cat-row editing" id="cat-row-${cat.id}">
      <input type="text" class="cat-emoji-input" id="edit-emoji-${cat.id}"
        value="${esc(cat.emoji)}" maxlength="4">
      <input type="text" class="cat-name-input" id="edit-name-${cat.id}"
        value="${esc(cat.name)}"
        onkeydown="if(event.key==='Enter'){event.preventDefault();saveEditCat('${cat.id}');}
                   if(event.key==='Escape'){cancelEditCat('${cat.id}');}">
      <div class="cat-row-actions">
        <button class="btn btn-primary btn-small" onclick="saveEditCat('${cat.id}')">Save</button>
        <button class="btn btn-secondary btn-small" onclick="cancelEditCat('${cat.id}')">Cancel</button>
      </div>
    </div>`;
}

// ── Add ───────────────────────────────────────────────────────

function addCategory() {
  const nameEl  = document.getElementById('new-cat-name');
  const emojiEl = document.getElementById('new-cat-emoji');
  const name    = nameEl?.value.trim();
  const emoji   = emojiEl?.value.trim() || '🍴';

  if (!name) { showToast('Enter a category name', 'error'); nameEl?.focus(); return; }
  if (state.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
    showToast(`"${name}" already exists`, 'error'); return;
  }

  const cat = { id: uid(), name, emoji };
  state.categories.push(cat);
  saveCategories();
  renderSidebarCategories();

  nameEl.value  = '';
  emojiEl.value = '';
  nameEl.focus();

  // Append new row (or replace empty state)
  const list = document.getElementById('cat-list');
  if (list) {
    const emptyState = list.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
    list.insertAdjacentHTML('beforeend', renderCatRow(cat));
  }

  // Update header count
  const countEl = document.querySelector('.categories-view .recipe-count');
  if (countEl) {
    const n = state.categories.length;
    countEl.textContent = `${n} categor${n !== 1 ? 'ies' : 'y'}`;
  }

  showToast(`"${name}" added!`);
}

function pickEmoji(emoji) {
  const el = document.getElementById('new-cat-emoji');
  if (el) { el.value = emoji; el.focus(); }
}

// ── Edit ──────────────────────────────────────────────────────

function startEditCat(id) {
  const cat = getCategoryById(id);
  if (!cat) return;
  const row = document.getElementById(`cat-row-${id}`);
  if (row) {
    row.outerHTML = renderCatRowEdit(cat);
    document.getElementById(`edit-name-${id}`)?.focus();
  }
}

function cancelEditCat(id) {
  const cat = getCategoryById(id);
  if (!cat) return;
  const row = document.getElementById(`cat-row-${id}`);
  if (row) row.outerHTML = renderCatRow(cat);
}

function saveEditCat(id) {
  const nameEl  = document.getElementById(`edit-name-${id}`);
  const emojiEl = document.getElementById(`edit-emoji-${id}`);
  const name    = nameEl?.value.trim();
  const emoji   = emojiEl?.value.trim() || '🍴';

  if (!name) { showToast('Name cannot be empty', 'error'); nameEl?.focus(); return; }
  if (state.categories.some(c => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) {
    showToast(`"${name}" already exists`, 'error'); return;
  }

  const idx = state.categories.findIndex(c => c.id === id);
  if (idx !== -1) {
    state.categories[idx] = { ...state.categories[idx], name, emoji };
    saveCategories();
    renderSidebarCategories();
    const row = document.getElementById(`cat-row-${id}`);
    if (row) row.outerHTML = renderCatRow(state.categories[idx]);
    showToast('Category updated!');
  }
}

// ── Delete ────────────────────────────────────────────────────

function confirmDeleteCat(id) {
  const cat   = getCategoryById(id);
  if (!cat) return;
  const count = state.recipes.filter(r => (r.categories || []).includes(id)).length;

  confirmDialog(
    'Delete Category',
    `Delete "${cat.name}"?${count > 0 ? ` It will be removed from ${count} recipe${count !== 1 ? 's' : ''}.` : ''}`,
    () => {
      state.categories = state.categories.filter(c => c.id !== id);
      state.recipes    = state.recipes.map(r => ({
        ...r,
        categories: (r.categories || []).filter(cid => cid !== id),
      }));
      saveData();
      saveCategories();

      if (state.category === id) state.category = 'all';
      renderSidebarCategories();

      // Remove row from DOM
      document.getElementById(`cat-row-${id}`)?.remove();

      // Show empty state if none left
      const list = document.getElementById('cat-list');
      if (list && state.categories.length === 0) {
        list.innerHTML = `<div class="empty-state" style="padding:48px 0">
          <div class="empty-icon">🏷️</div>
          <h2>No categories yet</h2>
          <p>Add your first category above.</p>
        </div>`;
      }

      const countEl = document.querySelector('.categories-view .recipe-count');
      if (countEl) {
        const n = state.categories.length;
        countEl.textContent = `${n} categor${n !== 1 ? 'ies' : 'y'}`;
      }

      showToast(`"${cat.name}" deleted.`);
    }
  );
}

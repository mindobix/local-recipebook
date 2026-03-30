/* ============================================================
   views/form.js — Create / Edit recipe form
   ============================================================ */

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Very Hot'];

// ── Template ──────────────────────────────────────────────────

function renderForm(id) {
  const r          = id ? state.recipes.find(x => x.id === id) : null;
  const isEdit     = !!r;
  const groups     = r?.ingredientGroups || [{ name: '', items: [{ amount: '', item: '' }] }];
  const steps      = r?.instructions    || [''];
  const selCats    = r?.categories      || [];
  const backTarget = isEdit ? `'detail','${id}'` : `'home'`;

  return `
    <div class="form-view">
      <div class="form-nav">
        <button class="btn-back" onclick="go(${backTarget})">← Back</button>
        <h1 class="form-title">${isEdit ? 'Edit Recipe' : 'New Recipe'}</h1>
      </div>

      <form id="recipe-form">

        <!-- ── Basic Info ── -->
        <div class="form-section">
          <h2 class="form-section-title">Basic Information</h2>

          <div class="form-row">
            <div class="form-group form-group-full">
              <label>Recipe Title *</label>
              <input type="text" name="title" required placeholder="e.g. Fluffy Pancakes"
                value="${esc(r?.title || '')}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group form-group-full">
              <label>Description</label>
              <textarea name="description" rows="2"
                placeholder="A brief description…">${esc(r?.description || '')}</textarea>
            </div>
          </div>

          <div class="form-row form-row-2">
            <div class="form-group">
              <label>Servings</label>
              <input type="text" name="servings" placeholder="e.g. 4"
                value="${esc(r?.servings || '')}">
            </div>
            <div class="form-group">
              <label>Difficulty</label>
              <select name="difficulty">
                <option value="">— Select —</option>
                ${DIFFICULTIES.map(d => `<option value="${d}"${r?.difficulty === d ? ' selected' : ''}>${d}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-row form-row-2">
            <div class="form-group">
              <label>Prep Time</label>
              <input type="text" name="prepTime" placeholder="e.g. 15 min"
                value="${esc(r?.prepTime || '')}">
            </div>
            <div class="form-group">
              <label>Cook Time</label>
              <input type="text" name="cookTime" placeholder="e.g. 30 min"
                value="${esc(r?.cookTime || '')}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group form-group-full">
              <label>Tags (comma-separated)</label>
              <input type="text" name="tags" placeholder="quick, healthy, spicy"
                value="${esc((r?.tags || []).join(', '))}">
            </div>
          </div>
        </div>

        <!-- ── Categories ── -->
        <div class="form-section">
          <h2 class="form-section-title">Categories</h2>
          ${state.categories.length === 0 ? `
            <p class="form-hint">
              No categories yet.
              <button type="button" class="btn-inline-link" onclick="go('categories')">Create some first →</button>
            </p>` : `
            <p class="form-hint">Select all that apply.</p>
            <div class="cat-chips-selector" id="cat-chips-selector">
              ${state.categories.map(cat => `
                <button type="button"
                  class="cat-chip${selCats.includes(cat.id) ? ' selected' : ''}"
                  data-id="${cat.id}"
                  onclick="toggleCatChip(this)">
                  ${cat.emoji} ${esc(cat.name)}
                </button>`).join('')}
            </div>`}
        </div>

        <!-- ── Photo ── -->
        <div class="form-section">
          <h2 class="form-section-title">Photo</h2>
          <div class="image-upload-area" id="image-upload-area">
            ${r?.image
              ? `<img src="${r.image}" id="image-preview" class="image-preview-thumb">`
              : `<div id="image-upload-placeholder" class="upload-placeholder">
                  <span class="upload-icon">📷</span>
                  <p>Click to upload or drag &amp; drop</p>
                  <p class="upload-hint">JPG, PNG, WebP — max 5 MB</p>
                 </div>`}
            <input type="file" id="image-input" accept="image/*" style="display:none">
          </div>
          <input type="hidden" id="image-data" value="${r?.image ? 'keep' : ''}">
          ${r?.image ? `<button type="button" class="btn-remove-image" id="btn-remove-image">Remove photo</button>` : ''}
        </div>

        <!-- ── Ingredients ── -->
        <div class="form-section">
          <h2 class="form-section-title">Ingredients</h2>
          <div id="ingredient-groups">
            ${groups.map((g, gi) => renderGroupForm(g, gi)).join('')}
          </div>
          <button type="button" class="btn btn-dashed" style="margin-top:8px"
            onclick="addGroup()">+ Add Ingredient Group</button>
        </div>

        <!-- ── Instructions ── -->
        <div class="form-section">
          <h2 class="form-section-title">Instructions</h2>
          <div id="instruction-steps">
            ${steps.map((s, i) => renderStepForm(s, i)).join('')}
          </div>
          <button type="button" class="btn btn-dashed" style="margin-top:8px"
            onclick="addStep()">+ Add Step</button>
        </div>

        <!-- ── Notes ── -->
        <div class="form-section">
          <h2 class="form-section-title">Notes</h2>
          <div class="form-group">
            <textarea name="notes" rows="3"
              placeholder="Tips, variations, personal notes…">${esc(r?.notes || '')}</textarea>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary"
            onclick="go(${backTarget})">Cancel</button>
          <button type="submit" class="btn btn-primary btn-large">
            ${isEdit ? '💾 Save Changes' : '✨ Create Recipe'}
          </button>
        </div>

      </form>
    </div>`;
}

// ── Category chip toggle ──────────────────────────────────────

function toggleCatChip(btn) {
  btn.classList.toggle('selected');
}

// ── Sub-templates ─────────────────────────────────────────────

function renderGroupForm(g, gi) {
  return `
    <div class="ingredient-group" id="ig-${gi}">
      <div class="group-header">
        <input class="group-name-input" type="text"
          placeholder="Group name (optional, e.g. 'For the sauce')"
          value="${esc(g.name || '')}">
        <button type="button" class="btn-remove-group" onclick="removeGroup(${gi})">✕</button>
      </div>
      <div class="ingredient-items" id="ii-${gi}">
        ${(g.items || []).map((item, ii) => renderItemForm(item, gi, ii)).join('')}
      </div>
      <button type="button" class="btn btn-small btn-dashed" style="margin-top:8px"
        onclick="addItem(${gi})">+ Add Ingredient</button>
    </div>`;
}

function renderItemForm(item, gi, ii) {
  return `
    <div class="ingredient-item-row" id="ii-${gi}-${ii}">
      <input class="ing-amount" type="text" placeholder="Amount" value="${esc(item.amount || '')}">
      <input class="ing-item"   type="text" placeholder="Ingredient" value="${esc(item.item || '')}">
      <button type="button" class="btn-remove-item" onclick="removeItem(${gi},${ii})">✕</button>
    </div>`;
}

function renderStepForm(step, i) {
  return `
    <div class="instruction-step-row" id="st-${i}">
      <span class="step-num">${i + 1}</span>
      <textarea class="step-text" rows="2" placeholder="Describe this step…">${esc(step)}</textarea>
      <button type="button" class="btn-remove-item" onclick="removeStep(${i})">✕</button>
    </div>`;
}

// ── Dynamic mutations ─────────────────────────────────────────

function addGroup() {
  const c = document.getElementById('ingredient-groups');
  const gi = c.querySelectorAll('.ingredient-group').length;
  c.insertAdjacentHTML('beforeend', renderGroupForm({ name: '', items: [{ amount: '', item: '' }] }, gi));
}

function removeGroup(gi) {
  document.getElementById(`ig-${gi}`)?.remove();
  reindexGroups();
}

function addItem(gi) {
  const c = document.getElementById(`ii-${gi}`);
  if (!c) return;
  const ii = c.querySelectorAll('.ingredient-item-row').length;
  c.insertAdjacentHTML('beforeend', renderItemForm({ amount: '', item: '' }, gi, ii));
}

function removeItem(gi, ii) {
  document.getElementById(`ii-${gi}-${ii}`)?.remove();
  reindexGroups();
}

function addStep() {
  const c = document.getElementById('instruction-steps');
  const i = c.querySelectorAll('.instruction-step-row').length;
  c.insertAdjacentHTML('beforeend', renderStepForm('', i));
}

function removeStep(i) {
  document.getElementById(`st-${i}`)?.remove();
  reindexSteps();
}

function reindexGroups() {
  document.querySelectorAll('.ingredient-group').forEach((g, gi) => {
    g.id = `ig-${gi}`;
    const itemsContainer = g.querySelector('.ingredient-items');
    if (itemsContainer) itemsContainer.id = `ii-${gi}`;
    g.querySelector('.btn-remove-group')?.setAttribute('onclick', `removeGroup(${gi})`);
    g.querySelector('.btn.btn-small.btn-dashed')?.setAttribute('onclick', `addItem(${gi})`);
    g.querySelectorAll('.ingredient-item-row').forEach((row, ii) => {
      row.id = `ii-${gi}-${ii}`;
      row.querySelector('.btn-remove-item')?.setAttribute('onclick', `removeItem(${gi},${ii})`);
    });
  });
}

function reindexSteps() {
  document.querySelectorAll('.instruction-step-row').forEach((row, i) => {
    row.id = `st-${i}`;
    const num = row.querySelector('.step-num');
    if (num) num.textContent = i + 1;
    row.querySelector('.btn-remove-item')?.setAttribute('onclick', `removeStep(${i})`);
  });
}

// ── Image upload ──────────────────────────────────────────────

function attachFormListeners() {
  const area  = document.getElementById('image-upload-area');
  const input = document.getElementById('image-input');

  if (area && input) {
    area.addEventListener('click', () => input.click());
    area.addEventListener('dragover',  e => { e.preventDefault(); area.classList.add('drag-over'); });
    area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
    area.addEventListener('drop', async e => {
      e.preventDefault();
      area.classList.remove('drag-over');
      const f = e.dataTransfer.files[0];
      if (f?.type.startsWith('image/')) await applyImage(f);
    });
    input.addEventListener('change', async e => {
      if (e.target.files[0]) await applyImage(e.target.files[0]);
    });
  }

  document.getElementById('btn-remove-image')?.addEventListener('click', clearImage);
  document.getElementById('recipe-form')?.addEventListener('submit', handleSubmit);
}

async function applyImage(file) {
  if (file.size > 5 * 1024 * 1024) {
    showToast('Image too large (max 5 MB)', 'error');
    return;
  }
  try {
    const b64 = await fileToBase64(file);
    document.getElementById('image-data').value = b64;

    const area = document.getElementById('image-upload-area');
    document.getElementById('image-upload-placeholder')?.remove();

    let img = document.getElementById('image-preview');
    if (!img) {
      img = document.createElement('img');
      img.id = 'image-preview';
      img.className = 'image-preview-thumb';
      area.insertBefore(img, document.getElementById('image-input'));
    }
    img.src = b64;

    if (!document.getElementById('btn-remove-image')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-remove-image';
      btn.className = 'btn-remove-image';
      btn.textContent = 'Remove photo';
      btn.addEventListener('click', clearImage);
      area.insertAdjacentElement('afterend', btn);
    }
  } catch {
    showToast('Failed to load image', 'error');
  }
}

function clearImage() {
  document.getElementById('image-data').value = '';
  document.getElementById('image-preview')?.remove();
  document.getElementById('btn-remove-image')?.remove();

  const area = document.getElementById('image-upload-area');
  if (!document.getElementById('image-upload-placeholder')) {
    const ph = document.createElement('div');
    ph.id = 'image-upload-placeholder';
    ph.className = 'upload-placeholder';
    ph.innerHTML = `
      <span class="upload-icon">📷</span>
      <p>Click to upload or drag &amp; drop</p>
      <p class="upload-hint">JPG, PNG, WebP — max 5 MB</p>`;
    area.insertBefore(ph, document.getElementById('image-input'));
  }
}

// ── Form submission ───────────────────────────────────────────

function handleSubmit(e) {
  e.preventDefault();
  const fd = new FormData(e.target);

  const ingredientGroups = collectIngredientGroups();
  const instructions     = collectInstructions();
  const categories       = collectCategories();
  const image            = resolveImage();
  const tags  = (fd.get('tags') || '').split(',').map(t => t.trim()).filter(Boolean);
  const now   = Date.now();

  const fields = {
    title:       fd.get('title'),
    description: fd.get('description'),
    servings:    fd.get('servings'),
    difficulty:  fd.get('difficulty'),
    prepTime:    fd.get('prepTime'),
    cookTime:    fd.get('cookTime'),
    notes:       fd.get('notes'),
    tags, categories, ingredientGroups, instructions, image,
  };

  if (state.editingId) {
    const idx = state.recipes.findIndex(r => r.id === state.editingId);
    if (idx !== -1) {
      state.recipes[idx] = { ...state.recipes[idx], ...fields, updatedAt: now };
      try { saveData(); showToast('Recipe updated!'); go('detail', state.editingId); }
      catch { /* quota error already shown */ }
    }
  } else {
    const recipe = { id: uid(), ...fields, createdAt: now, updatedAt: now };
    state.recipes.unshift(recipe);
    try { saveData(); showToast('Recipe created! 🎉'); go('detail', recipe.id); }
    catch { state.recipes.shift(); }
  }
}

function collectIngredientGroups() {
  const groups = [];
  document.querySelectorAll('.ingredient-group').forEach(g => {
    const name  = g.querySelector('.group-name-input')?.value.trim() || '';
    const items = [];
    g.querySelectorAll('.ingredient-item-row').forEach(row => {
      const amount = row.querySelector('.ing-amount')?.value.trim() || '';
      const item   = row.querySelector('.ing-item')?.value.trim()   || '';
      if (item) items.push({ amount, item });
    });
    if (items.length) groups.push({ name, items });
  });
  return groups;
}

function collectInstructions() {
  const steps = [];
  document.querySelectorAll('.instruction-step-row .step-text').forEach(ta => {
    const t = ta.value.trim();
    if (t) steps.push(t);
  });
  return steps;
}

function collectCategories() {
  return Array.from(document.querySelectorAll('.cat-chip.selected'))
    .map(el => el.dataset.id);
}

function resolveImage() {
  const val = document.getElementById('image-data')?.value || '';
  if (val.startsWith('data:')) return val;
  if (val === 'keep' && state.editingId) {
    return state.recipes.find(r => r.id === state.editingId)?.image || null;
  }
  return null;
}

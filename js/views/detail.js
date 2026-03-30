/* ============================================================
   views/detail.js — Cookbook-style recipe detail view
   ============================================================ */

function renderDetail(id) {
  const r = state.recipes.find(x => x.id === id);
  if (!r) {
    return `<div style="padding:40px;text-align:center">
      Recipe not found.
      <button class="btn btn-secondary" onclick="go('home')">Go back</button>
    </div>`;
  }

  const groups = r.ingredientGroups || [];
  const cats   = (r.categories || []).map(id => getCategoryById(id)).filter(Boolean);

  return `
    <div class="detail-view">

      <div class="detail-nav">
        <button class="btn-back" onclick="go('home')">← Back to Recipes</button>
        <div class="detail-actions">
          <button class="btn btn-secondary" onclick="go('form','${r.id}')">✏️ Edit</button>
          <button class="btn btn-danger-outline" onclick="deleteRecipe('${r.id}')">🗑 Delete</button>
          <button class="btn btn-secondary" onclick="window.print()">🖨 Print</button>
        </div>
      </div>

      ${r.image
        ? `<div class="detail-hero"><img src="${r.image}" alt="${esc(r.title)}"></div>`
        : `<div class="detail-hero detail-hero-placeholder">${catEmoji((r.categories || [])[0])}</div>`}

      <div class="detail-header">
        ${cats.length ? `
          <div class="detail-categories">
            ${cats.map(c => `<span class="detail-category">${c.emoji} ${esc(c.name)}</span>`).join('')}
          </div>` : ''}
        <h1 class="detail-title">${esc(r.title)}</h1>
        ${r.description ? `<p class="detail-description">${esc(r.description)}</p>` : ''}
        <div class="detail-meta-row">
          ${r.servings   ? metaChip('👥', 'Serves',     r.servings)   : ''}
          ${r.prepTime   ? metaChip('⏱',  'Prep',       r.prepTime)   : ''}
          ${r.cookTime   ? metaChip('🍳', 'Cook',       r.cookTime)   : ''}
          ${r.difficulty ? metaChip(r.difficulty === 'Very Hot' ? '🌶️' : '📊', 'Difficulty', r.difficulty) : ''}
        </div>
      </div>

      <div class="detail-divider"></div>

      <div class="detail-content">

        <!-- Left column: Ingredients + Notes -->
        <div class="detail-ingredients">
          <span class="section-title">Ingredients</span>
          ${groups.map(g => `
            ${g.name ? `<p class="ingredient-group-title">${esc(g.name)}</p>` : ''}
            <ul class="ingredient-list">
              ${(g.items || []).map(item => `
                <li class="ingredient-item">
                  <span class="ingredient-dot"></span>
                  <span>
                    ${item.amount ? `<strong class="ingredient-amount">${esc(item.amount)}</strong> ` : ''}
                    ${esc(item.item)}
                  </span>
                </li>`).join('')}
            </ul>`).join('')}

          ${r.notes ? `
            <div class="detail-notes">
              <span class="section-title">Notes</span>
              <p>${esc(r.notes)}</p>
            </div>` : ''}
        </div>

        <!-- Right column: Instructions -->
        <div class="detail-instructions">
          <span class="section-title">Instructions</span>
          <ol class="instruction-list">
            ${(r.instructions || []).map((step, i) => `
              <li class="instruction-step">
                <span class="step-number">${i + 1}</span>
                <p>${esc(step)}</p>
              </li>`).join('')}
          </ol>
        </div>

      </div>

      ${r.tags && r.tags.length ? `
        <div class="detail-tags">
          ${r.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>` : ''}

      <div class="detail-footer">
        Added ${fmtDate(r.createdAt)}
        ${r.updatedAt !== r.createdAt ? ` · Updated ${fmtDate(r.updatedAt)}` : ''}
      </div>

    </div>`;
}

function metaChip(icon, label, value) {
  return `
    <div class="meta-chip">
      <span class="meta-chip-icon">${icon}</span>
      <div>
        <span class="meta-chip-label">${esc(label)}</span>
        <span class="meta-chip-value">${esc(value)}</span>
      </div>
    </div>`;
}

function deleteRecipe(id) {
  const r = state.recipes.find(x => x.id === id);
  if (!r) return;
  confirmDialog(
    'Delete Recipe',
    `Are you sure you want to delete "${r.title}"? This cannot be undone.`,
    () => {
      state.recipes = state.recipes.filter(x => x.id !== id);
      saveData();
      showToast(`"${r.title}" deleted.`);
      go('home');
    }
  );
}

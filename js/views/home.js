/* ============================================================
   views/home.js — Recipe grid and card rendering
   ============================================================ */

function renderHome() {
  const list = filtered();
  const activeCat = state.category !== 'all' ? getCategoryById(state.category) : null;
  const catLabel  = activeCat ? `${activeCat.emoji} ${activeCat.name}` : 'All Recipes';

  if (!list.length) {
    return `
      <div class="view-header">
        <h1 class="view-title">${esc(catLabel)}</h1>
      </div>
      <div class="empty-state">
        <div class="empty-icon">📖</div>
        <h2>${state.search ? 'No results found' : 'No recipes yet'}</h2>
        <p>${state.search
          ? `Nothing matched "${esc(state.search)}". Try different keywords.`
          : 'Start building your cookbook — add your first recipe!'}</p>
        ${!state.search ? `<button class="btn btn-primary" onclick="go('form')">+ Add First Recipe</button>` : ''}
      </div>`;
  }

  return `
    <div class="view-header">
      <h1 class="view-title">${esc(catLabel)}</h1>
      <span class="recipe-count">${list.length} recipe${list.length !== 1 ? 's' : ''}</span>
    </div>
    <div class="recipe-grid">
      ${list.map(renderCard).join('')}
    </div>`;
}

function renderCard(r) {
  const time     = [r.prepTime, r.cookTime].filter(Boolean).join(' + ');
  const diffCls  = { Easy: 'diff-easy', Medium: 'diff-medium', Hard: 'diff-hard', 'Very Hot': 'diff-hot' }[r.difficulty] || '';
  const cats     = (r.categories || []).slice(0, 2).map(id => getCategoryById(id)).filter(Boolean);
  const firstCat = cats[0];

  return `
    <article class="recipe-card" onclick="go('detail','${r.id}')">
      <div class="card-image">
        ${r.image
          ? `<img src="${r.image}" alt="${esc(r.title)}" loading="lazy">`
          : `<div class="card-image-placeholder">${catEmoji((r.categories || [])[0])}</div>`}
        <div class="card-badges">
          ${cats.map(c => `<span class="card-category">${c.emoji} ${esc(c.name)}</span>`).join('')}
        </div>
      </div>
      <div class="card-body">
        <h2 class="card-title">${esc(r.title)}</h2>
        ${r.description ? `<p class="card-desc">${esc(r.description)}</p>` : ''}
        <div class="card-meta">
          ${r.servings   ? `<span class="meta-item">👥 ${esc(r.servings)}</span>`  : ''}
          ${time         ? `<span class="meta-item">⏱ ${esc(time)}</span>`         : ''}
          ${r.difficulty ? `<span class="meta-item meta-diff ${diffCls}">${esc(r.difficulty)}</span>` : ''}
        </div>
      </div>
    </article>`;
}

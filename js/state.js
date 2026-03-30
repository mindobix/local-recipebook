/* ============================================================
   state.js — App state, localStorage persistence, filtering
   ============================================================ */

const STORAGE_KEY    = 'recipebook_v1';
const CATEGORIES_KEY = 'recipebook_categories_v1';
const VERSION        = '1.0';

const DEFAULT_CATEGORIES = [
  { id: 'breakfast',   name: 'Breakfast',   emoji: '🌅' },
  { id: 'lunch',       name: 'Lunch',       emoji: '🥗' },
  { id: 'dinner',      name: 'Dinner',      emoji: '🍽️' },
  { id: 'main-course', name: 'Main Course', emoji: '🍽️' },
  { id: 'dessert',     name: 'Dessert',     emoji: '🍰' },
  { id: 'snack',       name: 'Snack',       emoji: '🥨' },
  { id: 'drinks',      name: 'Drinks',      emoji: '🥤' },
  { id: 'soup',        name: 'Soup',        emoji: '🍲' },
  { id: 'salad',       name: 'Salad',       emoji: '🥙' },
  { id: 'baking',      name: 'Baking',      emoji: '🍞' },
  { id: 'other',       name: 'Other',       emoji: '🍴' },
];

const state = {
  recipes:    [],
  categories: [],
  view:       'home',   // 'home' | 'detail' | 'form' | 'categories'
  editingId:  null,
  detailId:   null,
  search:     '',
  category:   'all',
  sort:       'newest',
};

// ── Persistence ───────────────────────────────────────────────

function loadData() {
  // Categories must load before recipes (migration depends on them)
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    state.categories = raw ? JSON.parse(raw) : [...DEFAULT_CATEGORIES];
  } catch {
    state.categories = [...DEFAULT_CATEGORIES];
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state.recipes = JSON.parse(raw);
      migrateRecipes();
    }
  } catch {
    state.recipes = [];
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.recipes));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showToast('Storage limit reached. Try removing recipe photos.', 'error');
    }
    throw e;
  }
}

function saveCategories() {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(state.categories));
}

// ── Migration ─────────────────────────────────────────────────
// Converts old single-string `category` field → `categories` array of IDs

function migrateRecipes() {
  state.recipes = state.recipes.map(r => {
    if (r.category !== undefined && !r.categories) {
      const match = state.categories.find(c => c.name === r.category);
      const { category, ...rest } = r;
      return { ...rest, categories: match ? [match.id] : [] };
    }
    return r;
  });
}

// ── Category helpers ──────────────────────────────────────────

function getCategoryById(id) {
  return state.categories.find(c => c.id === id);
}

// ── Filtering & Sorting ───────────────────────────────────────

function filtered() {
  let list = [...state.recipes];

  if (state.category !== 'all') {
    list = list.filter(r => (r.categories || []).includes(state.category));
  }

  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter(r =>
      r.title.toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q) ||
      (r.tags || []).some(t => t.toLowerCase().includes(q)) ||
      (r.ingredientGroups || []).some(g =>
        (g.items || []).some(i => i.item.toLowerCase().includes(q))
      )
    );
  }

  const sorts = {
    newest: (a, b) => b.createdAt - a.createdAt,
    oldest: (a, b) => a.createdAt - b.createdAt,
    az:     (a, b) => a.title.localeCompare(b.title),
    za:     (a, b) => b.title.localeCompare(a.title),
  };
  list.sort(sorts[state.sort] || sorts.newest);

  return list;
}

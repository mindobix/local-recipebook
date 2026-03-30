/* ============================================================
   backup.js — Export / Import / Seed sample data
   ============================================================ */

// ── Export ────────────────────────────────────────────────────

function exportData() {
  const payload = {
    version:       VERSION,
    exportedAt:    new Date().toISOString(),
    recipeCount:   state.recipes.length,
    categoryCount: state.categories.length,
    categories:    state.categories,
    recipes:       state.recipes,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `recipebook-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Backup saved — ${state.recipes.length} recipe(s), ${state.categories.length} categories`, 'success');
}

// ── Import ────────────────────────────────────────────────────

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!Array.isArray(data.recipes)) throw new Error('Invalid backup file');

      const rCount = data.recipes.length;
      const cCount = data.categories?.length || 0;

      confirmDialog(
        'Restore Backup',
        `Import ${rCount} recipe(s) and ${cCount} categor${cCount !== 1 ? 'ies' : 'y'}? Existing entries with matching IDs will be replaced.`,
        () => {
          // Merge categories
          if (Array.isArray(data.categories)) {
            const incomingCatIds = new Set(data.categories.map(c => c.id));
            const keptCats = state.categories.filter(c => !incomingCatIds.has(c.id));
            state.categories = [...data.categories, ...keptCats];
            saveCategories();
          }

          // Merge recipes
          const incomingIds = new Set(data.recipes.map(r => r.id));
          const kept        = state.recipes.filter(r => !incomingIds.has(r.id));
          state.recipes     = [...data.recipes, ...kept];
          saveData();

          renderSidebarCategories();
          showToast(`Imported ${rCount} recipe(s) and ${cCount} categor${cCount !== 1 ? 'ies' : 'y'}!`, 'success');
          go('home');
        }
      );
    } catch (err) {
      showToast('Import failed: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ── Seed ──────────────────────────────────────────────────────

function seedSamples() {
  const now = Date.now();
  state.recipes = [
    {
      id: uid(),
      title: 'Fluffy Pancakes',
      description: 'Light, airy pancakes perfect for a lazy weekend morning. Stack them high with your favourite toppings.',
      categories: ['breakfast', 'dessert'],
      servings: '6',
      prepTime: '10 min',
      cookTime: '15 min',
      difficulty: 'Easy',
      tags: ['breakfast', 'sweet', 'weekend', 'classic'],
      ingredientGroups: [
        {
          name: 'Pancakes',
          items: [
            { amount: '300g',   item: 'self-raising flour' },
            { amount: '1 tsp',  item: 'baking powder' },
            { amount: '1 tbsp', item: 'caster sugar' },
            { amount: '2',      item: 'medium eggs' },
            { amount: '1 tbsp', item: 'golden syrup' },
            { amount: '300ml',  item: 'milk' },
            { amount: '',       item: 'Butter, for cooking' },
          ],
        },
        {
          name: 'Possible toppings',
          items: [
            { amount: '', item: 'Golden syrup' },
            { amount: '', item: 'Banana' },
            { amount: '', item: 'Blueberries' },
            { amount: '', item: 'Strawberries' },
            { amount: '', item: 'Vanilla cream' },
          ],
        },
      ],
      instructions: [
        'Sift the flour, baking powder and sugar into a large bowl and combine with a small pinch of salt.',
        'Crack the eggs into the bowl and whisk until smooth.',
        'Add the golden syrup and milk while whisking.',
        'Whisk until you have a smooth batter and let the batter stand for a few minutes.',
        'Heat a knob of butter in a frying pan until melted and add a spoonful of batter to make pancakes the size you like.',
        'Cook until bubbles start to form on the surface, then flip and cook the other side. Remove from the pan and set aside.',
        'Repeat until all the batter is used up.',
        'Serve with your chosen toppings.',
        'You can freeze any remaining pancakes for up to 4 weeks.',
      ],
      notes: 'Suggestion: fold blueberries into the batter before cooking for a fruity twist.',
      image: null,
      createdAt: now - 86400000 * 3,
      updatedAt: now - 86400000 * 3,
    },
    {
      id: uid(),
      title: 'Avocado Toast with Egg',
      description: 'A simple, healthy breakfast when you need something delicious and fast. Ready in just 10 minutes.',
      categories: ['breakfast', 'snack'],
      servings: '2',
      prepTime: '5 min',
      cookTime: '5 min',
      difficulty: 'Easy',
      tags: ['breakfast', 'healthy', 'quick', 'vegetarian'],
      ingredientGroups: [
        {
          name: '',
          items: [
            { amount: '1 tsp',    item: 'butter' },
            { amount: '2',        item: 'eggs' },
            { amount: '2 slices', item: 'multigrain bread' },
            { amount: '1 ripe',   item: 'avocado, pitted and peeled' },
            { amount: '1 tsp',    item: 'lemon juice, or to taste' },
            { amount: '1 pinch',  item: 'cayenne pepper' },
            { amount: '1 pinch',  item: 'sea salt, to taste' },
            { amount: '1 pinch',  item: 'ground black pepper, to taste' },
          ],
        },
      ],
      instructions: [
        'Melt butter in a skillet over medium-low heat. Crack eggs into the skillet side by side and cook until eggs are white on the bottom layer and firm enough to flip, 2–3 minutes.',
        'Flip eggs, trying not to crack the yolk, and cook until egg reaches desired doneness, 2–5 minutes more.',
        'Meanwhile, toast bread slices to desired doneness, 3–5 minutes.',
        'Mash avocado in a bowl; stir in lemon juice, cayenne pepper, and sea salt. Spread avocado mixture onto toast.',
        'Top each slice with a fried egg and season with sea salt and black pepper.',
      ],
      notes: 'Sprinkle with red pepper flakes or everything bagel seasoning for extra flavour.',
      image: null,
      createdAt: now - 86400000,
      updatedAt: now - 86400000,
    },
    {
      id: uid(),
      title: 'Naga Chicken',
      description: 'Naga chillies have a wonderfully fruity aroma alongside eye-watering heat. This dish is for those who truly love their food hot and full of flavour.',
      categories: ['main-course', 'dinner'],
      servings: '1–2',
      prepTime: '10 min',
      cookTime: '30 min',
      difficulty: 'Very Hot',
      tags: ['chicken', 'spicy', 'curry', 'indian'],
      ingredientGroups: [
        {
          name: '',
          items: [
            { amount: '3 tbsp',   item: 'vegetable oil' },
            { amount: '1 tbsp',   item: 'garlic paste' },
            { amount: '1 medium', item: 'onion, peeled and finely sliced' },
            { amount: '2g',       item: 'salt' },
            { amount: '1 tsp',    item: 'kasoor methi' },
            { amount: '2 tbsp',   item: 'BIR mix powder' },
            { amount: '3 tbsp',   item: 'BIR tomato paste' },
            { amount: '2 tbsp',   item: 'BIR masala paste' },
            { amount: '½ tbsp',   item: 'BIR madras paste' },
            { amount: '½',        item: 'fresh tomato, chopped into chunks' },
            { amount: '4 tsp',    item: 'Mr Naga pickle' },
            { amount: '220g',     item: 'pre-cooked chicken' },
            { amount: '75g',      item: 'BIR base gravy, diluted with 75ml water & heated' },
            { amount: 'handful',  item: 'chopped fresh coriander' },
          ],
        },
      ],
      instructions: [
        'Heat a frying pan on a medium-high heat and add the vegetable oil.',
        'Add the garlic paste and stir for around 10 seconds.',
        'Add the sliced onion, salt and kasoor methi. Cook for 5–10 minutes stirring occasionally until translucent and completely softened.',
        'Add the BIR mix powder and stir for 10 seconds.',
        'Add the BIR tomato paste, BIR masala paste, BIR madras paste, Mr Naga pickle and fresh tomato and stir for 30 seconds.',
        'Add the pre-cooked chicken and stir for around 1 minute so all pieces are coated.',
        'Pour in half of the base gravy (75g) and cook on a high heat for around 2 minutes while occasionally stirring.',
        'Add the remaining gravy (75g) and cook on high heat until the sauce boils rapidly.',
        'Turn down to low heat and simmer for another 5 minutes until the sauce thickens and oil starts to separate.',
        'Add the coriander and stir through.',
      ],
      notes: 'BIR stands for British Indian Restaurant. BIR base gravy and paste recipes are widely available online.',
      image: null,
      createdAt: now - 86400000 * 6,
      updatedAt: now - 86400000 * 6,
    },
  ];
  saveData();
}

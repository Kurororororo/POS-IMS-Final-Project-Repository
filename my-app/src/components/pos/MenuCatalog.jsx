import MealCard from './MealCard';
import '../../styles/quickbite.css';

export default function MenuCatalog({
  meals = [],
  selectedCategory = 'All Items',
  onSelectCategory = () => {},
  searchQuery = '',
  onSearchChange = () => {},
  onAddMeal = () => {}
}) {
  const categories = ['All Items', 'Set Meals', 'Sides', 'Beverages'];

  const filteredMeals = meals.filter((meal) => {
    let matchesCategory = true;
    const cat = (selectedCategory || '').toLowerCase();
    if (cat.includes('set meal')) {
      matchesCategory = meal.category?.toLowerCase() === 'setmeal';
    } else if (cat.includes('side')) {
      matchesCategory = meal.category?.toLowerCase() === 'side';
    } else if (cat.includes('beverage')) {
      matchesCategory = meal.category?.toLowerCase() === 'beverage';
    }
    const matchesSearch = !searchQuery || 
      (meal.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (meal.sku || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: '1 1 60%' }}>
      {/* Top Filter Bar */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {categories.map((cat) => {
          const isActive = selectedCategory === cat || selectedCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              style={{
                backgroundColor: isActive ? '#2563eb' : '#ffffff',
                color: isActive ? '#ffffff' : '#000000',
                border: '1.5px solid #000000',
                padding: '9px 14px',
                fontSize: '12px',
                fontWeight: '700',
                letterSpacing: '0.2px',
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          );
        })}

        {/* Quick Search / Scan Box */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          border: '1.5px solid #000000',
          backgroundColor: '#ffffff',
          padding: '8px 12px',
          marginLeft: 'auto',
          width: '260px',
          gap: '8px'
        }}>
          <span style={{ fontSize: '14px', fontWeight: '800' }}>[|||]</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search or scan item..."
            style={{
              border: 'none',
              outline: 'none',
              fontSize: '12px',
              fontWeight: '500',
              width: '100%',
              fontFamily: 'inherit'
            }}
          />
        </div>
      </div>

      {/* Grid of Meal Cards */}
      <div className="qb-menu-grid" style={{
        display: 'grid',
        gap: '12px',
        overflowY: 'auto'
      }}>
        {filteredMeals.map((meal) => (
          <MealCard key={meal.id} meal={meal} onAdd={onAddMeal} />
        ))}
        {filteredMeals.length === 0 && (
          <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No menu items found.
          </div>
        )}
      </div>
    </div>
  );
}

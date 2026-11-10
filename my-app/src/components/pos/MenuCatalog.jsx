import MealCard from './MealCard';
import '../../styles/quickbite.css';

export default function MenuCatalog({
  meals = [],
  selectedCategory = 'SET MEALS [COMBO]',
  onSelectCategory = () => {},
  searchQuery = '',
  onSearchChange = () => {},
  onAddMeal = () => {}
}) {
  const categories = ['ALL ITEMS', 'SET MEALS [COMBO]', 'SIDES', 'BEVERAGES'];

  const filteredMeals = meals.filter((meal) => {
    let matchesCategory = true;
    if (selectedCategory === 'SET MEALS [COMBO]') {
      matchesCategory = meal.category?.toLowerCase() === 'setmeal';
    } else if (selectedCategory === 'SIDES') {
      matchesCategory = meal.category?.toLowerCase() === 'side';
    } else if (selectedCategory === 'BEVERAGES') {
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
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              style={{
                backgroundColor: isActive ? '#2563eb' : '#ffffff',
                color: isActive ? '#ffffff' : '#000000',
                border: '1.5px solid #000000',
                padding: '10px 14px',
                fontSize: '11px',
                fontWeight: '800',
                letterSpacing: '0.5px',
                cursor: 'pointer',
                textTransform: 'uppercase'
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
            placeholder="QUICK SEARCH / SCAN ITEM"
            style={{
              border: 'none',
              outline: 'none',
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              width: '100%',
              fontFamily: 'inherit'
            }}
          />
        </div>
      </div>

      {/* Grid of Meal Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px',
        overflowY: 'auto'
      }}>
        {filteredMeals.map((meal) => (
          <MealCard key={meal.id} meal={meal} onAdd={onAddMeal} />
        ))}
        {filteredMeals.length === 0 && (
          <div style={{ gridColumn: 'span 3', padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No menu items found.
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import '../../styles/quickbite.css';
import { getMenuItemImage, FALLBACK_IMAGE } from '../../constants/menuImages';

export default function MealCard({ meal = {}, onAdd = () => {} }) {
  const isOutOfStock = (meal?.currentStock ?? 0) <= 0;
  
  // Track images that failed to load to cleanly fall back without useEffect cascades
  const [failedImages, setFailedImages] = useState({});

  const resolvedImage = getMenuItemImage(meal);
  const isFailed = Boolean(failedImages[resolvedImage]);
  const imgSrc = isFailed ? FALLBACK_IMAGE : resolvedImage;

  const handleImageError = () => {
    setFailedImages(prev => ({ ...prev, [resolvedImage]: true }));
  };

  const mealPrice = Number(meal?.price ?? meal?.unitPrice ?? 0);
  const comboCode = meal?.code || meal?.sku || (meal?.id ? `ITEM #${meal.id}` : 'ITEM');
  const mealDescription = meal?.description || (meal?.category ? `${meal.category.toUpperCase()} SELECTION` : 'FRESH DAILY');

  return (
    <div style={{
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '350px',
      padding: '12px',
      position: 'relative',
      boxSizing: 'border-box',
      minWidth: 0,
      transition: 'box-shadow 0.15s ease-in-out'
    }}>
      {/* Top Header: Combo code + Stock Remaining */}
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <span style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: '800',
            padding: '3px 7px',
            letterSpacing: '0.5px',
            textTransform: 'uppercase'
          }}>
            {comboCode}
          </span>
          <span style={{
            border: '1px solid #000000',
            fontSize: '10px',
            fontWeight: '800',
            padding: '2px 6px',
            color: isOutOfStock ? '#dc2626' : (meal?.currentStock <= 10 ? '#d97706' : '#000000'),
            backgroundColor: isOutOfStock ? '#fef2f2' : '#ffffff'
          }}>
            {isOutOfStock ? 'OUT OF STOCK' : `${meal?.currentStock ?? 0} LEFT`}
          </span>
        </div>

        {/* Food / Beverage Image Banner */}
        <div style={{
          width: '100%',
          height: '145px',
          backgroundColor: '#f8fafc',
          border: '1px solid #000000',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          marginBottom: '10px'
        }}>
          <img
            src={imgSrc}
            alt={meal?.name ? `${meal.name} menu item` : 'QuickBite menu item'}
            loading="lazy"
            onError={handleImageError}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              display: 'block',
              filter: isOutOfStock ? 'grayscale(80%) opacity(0.55)' : 'none',
              transition: 'filter 0.2s ease-in-out'
            }}
          />
          {isOutOfStock && (
            <div style={{
              position: 'absolute',
              bottom: '6px',
              left: '6px',
              backgroundColor: 'rgba(220, 38, 38, 0.92)',
              color: '#ffffff',
              fontSize: '9px',
              fontWeight: '900',
              padding: '2px 6px',
              letterSpacing: '0.5px',
              textTransform: 'uppercase'
            }}>
              UNAVAILABLE
            </div>
          )}
        </div>

        {/* Menu Item Name & Description */}
        <h3 style={{
          fontSize: '14px',
          fontWeight: '900',
          textTransform: 'uppercase',
          margin: '0 0 4px 0',
          lineHeight: '1.25',
          color: '#000000',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          minHeight: '35px'
        }}>
          {meal?.name || 'Unnamed Item'}
        </h3>

        <p style={{
          fontSize: '11px',
          color: '#64748b',
          margin: 0,
          lineHeight: '1.3',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {mealDescription}
        </p>
      </div>

      {/* Bottom Row: Price & Add Button */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '10px',
        borderTop: '1px solid #e2e8f0',
        marginTop: '8px'
      }}>
        <div style={{
          fontSize: '19px',
          fontWeight: '900',
          color: '#000000',
          fontFamily: 'var(--qb-mono)'
        }}>
          ₱{mealPrice.toFixed(2)}
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => onAdd(meal)}
          style={{
            backgroundColor: isOutOfStock ? '#94a3b8' : '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '8px 16px',
            fontSize: '12px',
            fontWeight: '800',
            cursor: isOutOfStock ? 'not-allowed' : 'pointer',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          + ADD
        </button>
      </div>
    </div>
  );
}

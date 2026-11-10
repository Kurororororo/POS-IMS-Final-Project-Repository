import { useState, useEffect } from 'react';
import { inventoryService } from '../../api/inventoryService';
import '../../styles/quickbite.css';

export default function MenuManagement({ onMenuChanged = () => {} }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Add form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('SetMeal');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('20');
  const [newPar, setNewPar] = useState('15');

  // Edit modal state
  const [editingItem, setEditingItem] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('SetMeal');
  const [editPrice, setEditPrice] = useState('');
  const [editPar, setEditPar] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  // Delete modal state
  const [itemToDelete, setItemToDelete] = useState(null);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      const data = await inventoryService.getMenuItems(true);
      setItems(data || []);
    } catch (err) {
      setMessage({ text: `Failed to load menu items: ${err.message}`, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    inventoryService.getMenuItems(true).then((data) => {
      if (isMounted) setItems(data || []);
    }).catch((err) => {
      if (isMounted) setMessage({ text: `Failed to load menu items: ${err.message}`, type: 'error' });
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!newName.trim()) {
      setMessage({ text: 'Error: Menu item name is required.', type: 'error' });
      return;
    }

    const priceNum = Number(newPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setMessage({ text: 'Error: Price must be greater than zero.', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      await inventoryService.createMenuItem({
        name: newName.trim(),
        category: newCategory,
        price: priceNum,
        initialStock: Number(newStock) || 0,
        reorderPar: Number(newPar) || 15
      });

      setMessage({ text: `Success: Menu item "${newName.trim()}" created successfully!`, type: 'success' });
      setNewName('');
      setNewPrice('');
      setNewStock('20');
      setNewPar('15');
      await loadItems();
      onMenuChanged();
    } catch (err) {
      setMessage({ text: `Error: ${err.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditPrice(String(item.price));
    setEditPar(String(item.reorderPar));
    setEditIsActive(Boolean(item.isActive));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      alert('Menu item name is required.');
      return;
    }
    const priceNum = Number(editPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Price must be greater than zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      await inventoryService.updateMenuItem(editingItem.id, {
        name: editName.trim(),
        category: editCategory,
        price: priceNum,
        reorderPar: Number(editPar) || 15,
        isActive: editIsActive
      });

      setEditingItem(null);
      setMessage({ text: `Success: Menu item #${editingItem.id} updated!`, type: 'success' });
      await loadItems();
      onMenuChanged();
    } catch (err) {
      alert(`Error updating item: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsSubmitting(true);
    try {
      await inventoryService.deleteMenuItem(itemToDelete.id);
      setMessage({ text: `Menu item "${itemToDelete.name}" deactivated (soft deleted).`, type: 'success' });
      setItemToDelete(null);
      await loadItems();
      onMenuChanged();
    } catch (err) {
      alert(`Error deleting item: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Status Alert Banner */}
      {message.text && (
        <div style={{
          border: '1.5px solid #000000',
          padding: '12px 16px',
          backgroundColor: message.type === 'error' ? '#fee2e2' : '#dcfce7',
          color: message.type === 'error' ? '#991b1b' : '#166534',
          fontWeight: '800',
          fontSize: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage({ text: '', type: '' })}
            style={{ border: 'none', background: 'transparent', fontWeight: '900', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Add New Menu Item Card */}
      <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff' }}>
        <div style={{
          backgroundColor: '#000000',
          color: '#ffffff',
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '13px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            + ADD NEW MENU ITEM // CATALOG CONFIGURATION
          </span>
          <span style={{ fontSize: '10px', fontWeight: '800', backgroundColor: '#2563eb', padding: '2px 8px' }}>
            MANAGER ONLY
          </span>
        </div>

        <form onSubmit={handleCreate} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                ITEM NAME *
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Bacon BBQ Cheese Combo"
                required
                style={{
                  width: '100%',
                  border: '1.5px solid #000000',
                  padding: '8px 10px',
                  fontSize: '12px',
                  fontWeight: '700',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                CATEGORY *
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                style={{
                  width: '100%',
                  border: '1.5px solid #000000',
                  padding: '8px 10px',
                  fontSize: '12px',
                  fontWeight: '700',
                  fontFamily: 'inherit'
                }}
              >
                <option value="SetMeal">SetMeal (Combo)</option>
                <option value="Side">Side</option>
                <option value="Beverage">Beverage</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                PRICE (₱) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="299.00"
                required
                style={{
                  width: '100%',
                  border: '1.5px solid #000000',
                  padding: '8px 10px',
                  fontSize: '13px',
                  fontWeight: '800',
                  fontFamily: 'var(--qb-mono)'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                STARTING STOCK
              </label>
              <input
                type="number"
                min="0"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                style={{
                  width: '100%',
                  border: '1.5px solid #000000',
                  padding: '8px 10px',
                  fontSize: '13px',
                  fontWeight: '800',
                  fontFamily: 'var(--qb-mono)'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                REORDER PAR
              </label>
              <input
                type="number"
                min="1"
                value={newPar}
                onChange={(e) => setNewPar(e.target.value)}
                style={{
                  width: '100%',
                  border: '1.5px solid #000000',
                  padding: '8px 10px',
                  fontSize: '13px',
                  fontWeight: '800',
                  fontFamily: 'var(--qb-mono)'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '10px 24px',
                fontSize: '12px',
                fontWeight: '900',
                letterSpacing: '0.5px',
                cursor: isSubmitting ? 'wait' : 'pointer',
                textTransform: 'uppercase'
              }}
            >
              {isSubmitting ? 'CREATING ITEM...' : '+ SAVE MENU ITEM TO DATABASE'}
            </button>
          </div>
        </form>
      </div>

      {/* Catalog Table */}
      <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff' }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: '1.5px solid #000000',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: '900', margin: '0 0 2px 0', textTransform: 'uppercase' }}>
              REGISTERED MENU ITEMS CATALOG
            </h2>
            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '800' }}>
              REAL-TIME SUPABASE POSTGRESQL MENU RECORDS
            </div>
          </div>
          <span style={{ fontSize: '11px', fontWeight: '800', fontFamily: 'var(--qb-mono)' }}>
            TOTAL ITEMS: {items.length}
          </span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #000000', fontSize: '10px', textTransform: 'uppercase', color: '#475569' }}>
              <th style={{ padding: '8px 14px', fontWeight: '800', width: '50px' }}>ID</th>
              <th style={{ padding: '8px 14px', fontWeight: '800' }}>NAME</th>
              <th style={{ padding: '8px 14px', fontWeight: '800' }}>CATEGORY</th>
              <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'right' }}>PRICE</th>
              <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'center' }}>STOCK</th>
              <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'center' }}>PAR</th>
              <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'center' }}>STATUS</th>
              <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={8} style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontSize: '12px', fontWeight: '700' }}>
                  LOADING CATALOG FROM SUPABASE...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontSize: '12px', fontWeight: '700' }}>
                  NO MENU ITEMS REGISTERED YET. ADD ONE ABOVE!
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '12px' }}>
                  <td style={{ padding: '10px 14px', fontFamily: 'var(--qb-mono)', fontWeight: '800' }}>
                    #{item.id}
                  </td>
                  <td style={{ padding: '10px 14px', fontWeight: '800', color: '#000000' }}>
                    {item.name}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: '800',
                      textTransform: 'uppercase'
                    }}>
                      {item.category}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontFamily: 'var(--qb-mono)', fontWeight: '800' }}>
                    ₱{Number(item.price).toFixed(2)}
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'center', fontFamily: 'var(--qb-mono)', fontWeight: '900' }}>
                    {item.currentStock}
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'center', fontFamily: 'var(--qb-mono)', color: '#64748b' }}>
                    {item.reorderPar}
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                    <span style={{
                      backgroundColor: item.isActive ? '#16a34a' : '#64748b',
                      color: '#ffffff',
                      fontSize: '9px',
                      fontWeight: '800',
                      padding: '2px 6px'
                    }}>
                      {item.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        style={{
                          border: '1.5px solid #000000',
                          backgroundColor: '#ffffff',
                          color: '#000000',
                          padding: '4px 10px',
                          fontSize: '10px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          textTransform: 'uppercase'
                        }}
                      >
                        EDIT
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemToDelete(item)}
                        style={{
                          border: '1.5px solid #dc2626',
                          backgroundColor: '#dc2626',
                          color: '#ffffff',
                          padding: '4px 10px',
                          fontSize: '10px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          textTransform: 'uppercase'
                        }}
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingItem && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '540px',
            width: '100%',
            backgroundColor: '#ffffff',
            border: '2px solid #000000',
            padding: '24px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1.5px solid #000', paddingBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '900', textTransform: 'uppercase' }}>
                EDIT MENU ITEM #{editingItem.id}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                style={{ border: '1.5px solid #000', backgroundColor: '#fff', fontWeight: '900', padding: '2px 8px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                  ITEM NAME *
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  style={{ width: '100%', border: '1.5px solid #000', padding: '8px 10px', fontSize: '12px', fontWeight: '700' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                    CATEGORY
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    style={{ width: '100%', border: '1.5px solid #000', padding: '8px 10px', fontSize: '12px', fontWeight: '700' }}
                  >
                    <option value="SetMeal">SetMeal (Combo)</option>
                    <option value="Side">Side</option>
                    <option value="Beverage">Beverage</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                    PRICE (₱) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    required
                    style={{ width: '100%', border: '1.5px solid #000', padding: '8px 10px', fontSize: '13px', fontWeight: '800', fontFamily: 'var(--qb-mono)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                    REORDER PAR
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editPar}
                    onChange={(e) => setEditPar(e.target.value)}
                    style={{ width: '100%', border: '1.5px solid #000', padding: '8px 10px', fontSize: '13px', fontWeight: '800', fontFamily: 'var(--qb-mono)' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
                    STATUS
                  </label>
                  <select
                    value={editIsActive ? 'true' : 'false'}
                    onChange={(e) => setEditIsActive(e.target.value === 'true')}
                    style={{ width: '100%', border: '1.5px solid #000', padding: '8px 10px', fontSize: '12px', fontWeight: '700' }}
                  >
                    <option value="true">ACTIVE (VISIBLE ON POS)</option>
                    <option value="false">INACTIVE (HIDDEN)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  style={{ border: '1.5px solid #000', backgroundColor: '#fff', padding: '8px 16px', fontWeight: '800', fontSize: '11px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '8px 20px', fontWeight: '900', fontSize: '11px', cursor: isSubmitting ? 'wait' : 'pointer' }}
                >
                  {isSubmitting ? 'SAVING...' : 'UPDATE ITEM'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '460px',
            width: '100%',
            backgroundColor: '#ffffff',
            border: '2px solid #000000',
            padding: '24px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
          }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '900', textTransform: 'uppercase', color: '#dc2626' }}>
              ⚠ CONFIRM MENU ITEM DELETION
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#1e293b', margin: '0 0 16px 0' }}>
              Are you sure you want to deactivate / delete <strong>"{itemToDelete.name}"</strong> (ID #{itemToDelete.id})?
            </p>
            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '10px 12px',
              fontSize: '11px',
              color: '#64748b',
              marginBottom: '20px'
            }}>
              Note: If this item has past sales orders, the database will safely soft-delete it by setting <code>IsActive = false</code> to preserve accounting logs.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                style={{ border: '1.5px solid #000', backgroundColor: '#fff', padding: '8px 16px', fontWeight: '800', fontSize: '11px', cursor: 'pointer' }}
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 20px', fontWeight: '900', fontSize: '11px', cursor: isSubmitting ? 'wait' : 'pointer' }}
              >
                {isSubmitting ? 'DEACTIVATING...' : 'CONFIRM DELETION'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

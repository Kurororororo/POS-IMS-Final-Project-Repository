import { useState, useEffect, useRef } from 'react';
import Header from '../common/Header';
import MenuCatalog from './MenuCatalog';
import OrderTicket from './OrderTicket';
import CashTender from './CashTender';
import { posService } from '../../api/posService';
import '../../styles/quickbite.css';

export default function POSTerminal({
  currentUser = null,
  onSwitchUser = () => {},
  onOrderCompleted = () => {},
  currentView = 'POS',
  onNavigate = null,
  isManager = false
}) {
  const [meals, setMeals] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL ITEMS');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Clean initial ticket: starts completely empty on sign-in
  const [orderNumber, setOrderNumber] = useState(1);
  const [orderType, setOrderType] = useState('DINE IN');
  const [cartItems, setCartItems] = useState([]);
  const [cashTendered, setCashTendered] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const isSubmittingRef = useRef(false);

  // Load menu items from live API database
  const loadMenu = async () => {
    try {
      const data = await posService.getMenuCatalog('ALL');
      if (data) setMeals(data);
    } catch (err) {
      console.error('Error loading menu:', err);
    }
  };

  useEffect(() => {
    let isMounted = true;
    posService.getMenuCatalog('ALL').then(data => {
      if (isMounted && data) setMeals(data);
    }).catch(err => console.error('Menu load error:', err));
    return () => {
      isMounted = false;
    };
  }, []);

  const totalDue = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Cart operations - ticket only gets items when added
  const handleAddMeal = (meal) => {
    const mealId = meal.id ?? meal.mealId;
    setCartItems(prev => {
      const existing = prev.find(i => (i.id ?? i.mealId) === mealId);
      if (existing) {
        return prev.map(i => (i.id ?? i.mealId) === mealId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        id: mealId,
        mealId: mealId,
        sku: meal.sku,
        name: meal.name,
        customization: 'STANDARD COMBO // FRIES (R) + SODA',
        price: Number(meal.price || meal.unitPrice || 0),
        quantity: 1
      }];
    });
  };

  const handleUpdateQty = (itemId, newQty) => {
    setCartItems(prev => prev.map(item => (item.id ?? item.mealId) === itemId ? { ...item, quantity: newQty } : item));
  };

  const handleRemoveItem = (itemId) => {
    setCartItems(prev => prev.filter(item => (item.id ?? item.mealId) !== itemId));
  };

  const handleVoidOrder = () => {
    if (cartItems.length === 0) return;
    if (window.confirm('Are you sure you want to void this ticket?')) {
      setCartItems([]);
      setCashTendered(0);
    }
  };

  const handleAcceptOrder = async () => {
    if (isSubmittingRef.current || isProcessing) return;

    if (cartItems.length === 0) {
      alert('The ticket is empty. Please add items from the menu before checkout.');
      return;
    }

    if (cashTendered < totalDue) {
      alert(`Cash tendered (₱${cashTendered.toFixed(2)}) is less than total due (₱${totalDue.toFixed(2)}).`);
      return;
    }

    isSubmittingRef.current = true;
    setIsProcessing(true);
    try {
      const res = await posService.recordSale({
        orderNumber,
        type: orderType,
        items: cartItems,
        subtotal: totalDue,
        tax: 0,
        total: totalDue,
        cashTendered,
        changeDue: cashTendered - totalDue,
        cashierId: currentUser?.email || currentUser?.empId || 'cashier@quickbite.internal'
      });

      alert(`Sale recorded successfully! Order #${res.orderNumber || orderNumber} completed.`);
      onOrderCompleted(res);
      
      // Refresh live menu stock remaining from database
      await loadMenu();

      // Clear ticket and advance order sequence only on confirmed success
      setOrderNumber(prev => prev + 1);
      setCartItems([]);
      setCashTendered(0);
    } catch (err) {
      alert(`Error recording sale: ${err.message}`);
      // Cart items and cash tendered remain preserved on checkout failure
    } finally {
      setIsProcessing(false);
      isSubmittingRef.current = false;
    }
  };

  const handlePrintReceipt = async () => {
    await posService.printReceipt({ orderNumber, items: cartItems, total: totalDue });
    alert(`Receipt printed for Order #${orderNumber}`);
  };

  return (
    <div className="qb-app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        terminalName="REGISTER 04"
        terminalMode="TERMINAL MODE // CASH ONLY CHECKOUT"
        cashier={{ name: currentUser?.name || 'Cashier', role: currentUser?.role || 'Cashier', shift: 'Active Session' }}
        showCashier={true}
        showSwitchUser={true}
        onSwitchUser={onSwitchUser}
        currentView={currentView}
        onNavigate={onNavigate}
        isManager={isManager}
      />

      {/* Main Terminal Workspace Split */}
      <main className="qb-pos-main" style={{
        display: 'flex',
        flex: 1,
        padding: '16px 20px',
        gap: '20px',
        backgroundColor: '#ffffff'
      }}>
        {/* Left: Menu & Categories */}
        <MenuCatalog
          meals={meals}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddMeal={handleAddMeal}
        />

        {/* Right: Order Ticket & Cash Tender Panel */}
        <div style={{
          flex: '0 0 460px',
          border: '1.5px solid #000000',
          backgroundColor: '#ffffff',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <OrderTicket
            orderNumber={orderNumber}
            orderType={orderType}
            onTypeChange={setOrderType}
            items={cartItems}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
          />

          <CashTender
            totalDue={totalDue}
            cashTendered={cashTendered}
            onCashChange={setCashTendered}
            onAcceptOrder={handleAcceptOrder}
            onPrintReceipt={handlePrintReceipt}
            onVoidOrder={handleVoidOrder}
            isProcessing={isProcessing}
          />
        </div>
      </main>

      {/* Footer Copyright */}
      <footer style={{
        padding: '10px 24px',
        borderTop: '1px solid #000000',
        display: 'flex',
        justifyContent: 'flex-end',
        fontSize: '10px',
        fontWeight: '800',
        letterSpacing: '0.5px'
      }}>
        © QUICKBITE OS. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}

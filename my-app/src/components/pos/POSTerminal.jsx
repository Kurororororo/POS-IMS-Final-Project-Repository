import { useState, useEffect } from 'react';
import Header from '../common/Header';
import MenuCatalog from './MenuCatalog';
import OrderTicket from './OrderTicket';
import CashTender from './CashTender';
import { posService } from '../../api/posService';
import { INITIAL_SET_MEALS } from '../../constants/mockData';
import '../../styles/quickbite.css';

export default function POSTerminal({
  currentUser = null,
  onSwitchUser = () => {},
  onOrderCompleted = () => {}
}) {
  const [meals, setMeals] = useState(INITIAL_SET_MEALS);
  const [selectedCategory, setSelectedCategory] = useState('SET MEALS [COMBO]');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Order state matching Figma Order #1042
  const [orderNumber, setOrderNumber] = useState(1042);
  const [orderType, setOrderType] = useState('DINE IN');
  const [cartItems, setCartItems] = useState([
    {
      id: 'meal-a',
      name: 'Meal A: Classic Burger Combo',
      customization: 'STANDARD COMBO // FRIES (R) + SODA',
      price: 279.00,
      quantity: 1
    },
    {
      id: 'meal-b',
      name: 'Meal B: Double Bacon Meal',
      customization: 'LARGE COMBO // EXTRA BACON',
      price: 429.00,
      quantity: 1
    },
    {
      id: 'meal-e',
      name: 'Meal E: Kids Tender Meal',
      customization: 'REGULAR // APPLE SLICE, MILK',
      price: 249.00,
      quantity: 1
    }
  ]);

  const [cashTendered, setCashTendered] = useState(957.00);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load menu items from API / connected live database
  const loadMenu = async () => {
    const data = await posService.getMenuCatalog(selectedCategory);
    if (data && data.length) setMeals(data);
  };

  useEffect(() => {
    let isMounted = true;
    posService.getMenuCatalog(selectedCategory).then(data => {
      if (isMounted && data?.length) setMeals(data);
    });
    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  const totalDue = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Cart operations
  const handleAddMeal = (meal) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === meal.id);
      if (existing) {
        return prev.map(i => i.id === meal.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        id: meal.id,
        name: meal.name,
        customization: 'STANDARD COMBO // FRIES (R) + SODA',
        price: meal.price,
        quantity: 1
      }];
    });
  };

  const handleUpdateQty = (itemId, newQty) => {
    setCartItems(prev => prev.map(item => item.id === itemId ? { ...item, quantity: newQty } : item));
  };

  const handleRemoveItem = (itemId) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleVoidOrder = () => {
    if (window.confirm('Are you sure you want to void this order?')) {
      setCartItems([]);
      setCashTendered(0);
    }
  };

  const handleAcceptOrder = async () => {
    if (cashTendered < totalDue) {
      alert('Cash tendered is less than total due.');
      return;
    }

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
        cashierId: currentUser?.empId || 'EMP-9402'
      });

      alert(`Sale recorded successfully! Order #${orderNumber} completed.`);
      onOrderCompleted(res);
      
      // Refresh live menu stock remaining from database
      await loadMenu();

      // Advance to next order
      setOrderNumber(prev => prev + 1);
      setCartItems([]);
      setCashTendered(0);
    } catch (err) {
      alert(`Error recording sale: ${err.message}`);
    } finally {
      setIsProcessing(false);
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
        cashier={{ name: currentUser?.name || 'Operator', role: currentUser?.role || 'Cashier', shift: '02:14:08' }}
        showCashier={true}
        showSwitchUser={true}
        onSwitchUser={onSwitchUser}
      />

      {/* Main Terminal Workspace Split */}
      <main style={{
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


import React, { useState, useEffect, useMemo } from 'react';
import { Dish, CartItem, OrderRecord, PrinterStation } from './types';
import CustomerOrderView from './components/CustomerOrderView';
import AdminPanel from './components/AdminPanel';
import { ShoppingBag, Settings, Menu as MenuIcon } from 'lucide-react';

const INITIAL_MENU: Dish[] = [
  { id: '1', name: 'Crunchy Tempura', description: 'Crispy golden shrimp with light batter.', price: 12.99, category: 'Appetizers', image: 'https://picsum.photos/seed/tempura/400/300', station: PrinterStation.FRYER, isFavorite: false },
  { id: '2', name: 'Wagyu Beef Burger', description: 'Premium wagyu with truffle mayo.', price: 24.50, category: 'Main', image: 'https://picsum.photos/seed/wagyu/400/300', station: PrinterStation.GRILL, isFavorite: true },
  { id: '3', name: 'Dragon Roll', description: 'Eel and cucumber topped with avocado.', price: 18.00, category: 'Sushi', image: 'https://picsum.photos/seed/sushi/400/300', station: PrinterStation.SUSHI, isFavorite: false },
  { id: '4', name: 'Chicken Yakitori', description: 'Skewered chicken with sweet soy glaze.', price: 8.50, category: 'Grill', image: 'https://picsum.photos/seed/yakitori/400/300', station: PrinterStation.GRILL, isFavorite: false },
  { id: '5', name: 'Matcha Lava Cake', description: 'Molten green tea heart with vanilla ice cream.', price: 10.00, category: 'Dessert', image: 'https://picsum.photos/seed/matcha/400/300', station: PrinterStation.KITCHEN, isFavorite: true },
];

const App: React.FC = () => {
  const [view, setView] = useState<'customer' | 'admin'>('customer');
  const [menu, setMenu] = useState<Dish[]>(() => {
    const saved = localStorage.getItem('zendine_menu');
    return saved ? JSON.parse(saved) : INITIAL_MENU;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderHistory, setOrderHistory] = useState<OrderRecord[]>([]);

  useEffect(() => {
    localStorage.setItem('zendine_menu', JSON.stringify(menu));
  }, [menu]);

  const addToCart = (dish: Dish) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === dish.id);
      if (existing) {
        return prev.map(item => item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...dish, quantity: 1 }];
    });
  };

  const removeFromCart = (dishId: string) => {
    setCart(prev => prev.filter(item => item.id !== dishId));
  };

  const updateCartQuantity = (dishId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === dishId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const toggleFavorite = (dishId: string) => {
    setMenu(prev => prev.map(d => d.id === dishId ? { ...d, isFavorite: !d.isFavorite } : d));
  };

  const submitOrder = () => {
    const totalItemsInCart = cart.reduce((acc, item) => acc + item.quantity, 0);
    const now = Date.now();
    const timeString = new Date(now).toLocaleTimeString();
    const fiveMinutesAgo = now - 5 * 60 * 1000;
    
    const recentOrders = orderHistory.filter(o => o.timestamp > fiveMinutesAgo);
    const recentItemsCount = recentOrders.reduce((acc, o) => acc + o.itemCount, 0);

    if (recentItemsCount + totalItemsInCart > 8) {
      alert(`Ordering Limit Reached! You can only order 8 items every 5 minutes. (Ordered: ${recentItemsCount}, Trying to order: ${totalItemsInCart})`);
      return;
    }

    // Direct to printers (In a real app, this sends to a backend/socket)
    const stations = Array.from(new Set(cart.map(item => item.station)));
    
    console.log(`%c--- SUBMITTING ORDER AT ${timeString} ---`, 'color: #4f46e5; font-weight: bold;');
    
    stations.forEach(station => {
      const stationItems = cart.filter(item => item.station === station);
      const itemCount = stationItems.reduce((acc, i) => acc + i.quantity, 0);
      
      console.group(`PRINTER TICKET: [${station}]`);
      console.log(`Station: ${station}`);
      console.log(`Time: ${timeString}`);
      console.log(`Total Station Items: ${itemCount}`);
      console.table(stationItems.map(item => ({
        Name: item.name,
        Qty: item.quantity,
        Category: item.category
      })));
      console.groupEnd();
    });

    setOrderHistory(prev => [...prev, { timestamp: now, itemCount: totalItemsInCart }]);
    setCart([]);
    alert("Order submitted successfully! Printer tickets generated in console.");
  };

  return (
    <div className="min-h-screen flex flex-col max-w-5xl mx-auto bg-white shadow-xl relative">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">Z</div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">ZenDine</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setView(view === 'customer' ? 'admin' : 'customer')}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors flex items-center gap-2 text-slate-600 font-medium"
          >
            {view === 'customer' ? <Settings size={20} /> : <MenuIcon size={20} />}
            <span className="hidden sm:inline">{view === 'customer' ? 'Management' : 'Table Menu'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24">
        {view === 'customer' ? (
          <CustomerOrderView 
            menu={menu} 
            cart={cart} 
            addToCart={addToCart} 
            toggleFavorite={toggleFavorite} 
            removeFromCart={removeFromCart}
            updateCartQuantity={updateCartQuantity}
            submitOrder={submitOrder}
          />
        ) : (
          <AdminPanel 
            menu={menu} 
            setMenu={setMenu} 
          />
        )}
      </main>

      {/* Navigation for mobile view can be here if needed */}
    </div>
  );
};

export default App;

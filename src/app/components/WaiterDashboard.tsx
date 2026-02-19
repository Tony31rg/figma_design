import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import { LogOut, ShoppingCart, AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function WaiterDashboard() {
  const navigate = useNavigate();
  const { menuItems, waiterName, setUserRole, kitchenBusyMode, decrementStock } = useApp();
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [cart, setCart] = useState<{ [itemId: string]: number }>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);

  const handleLogout = () => {
    setUserRole(null);
    navigate('/');
  };

  const addToCart = (itemId: string) => {
    const item = menuItems.find((i) => i.id === itemId);
    if (!item) return;

    const currentQuantity = cart[itemId] || 0;
    if (item.stock <= currentQuantity) {
      toast.error(`Only ${item.stock} ${item.name} available!`);
      return;
    }

    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId]--;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const clearCart = () => {
    setCart({});
    toast.success('Cart cleared');
  };

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = menuItems.find((i) => i.id === itemId);
      return total + (item?.price || 0) * quantity;
    }, 0);
  };

  const getCartItemCount = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  };

  const handlePlaceOrder = () => {
    if (!selectedTable) {
      toast.error('Please enter a table number');
      return;
    }

    if (Object.keys(cart).length === 0) {
      toast.error('Cart is empty');
      return;
    }

    // Check stock and decrement
    for (const [itemId, quantity] of Object.entries(cart)) {
      const success = decrementStock(itemId, quantity);
      if (!success) {
        const item = menuItems.find((i) => i.id === itemId);
        toast.error(`Not enough stock for ${item?.name}`);
        return;
      }
    }

    const orderItems = Object.entries(cart).map(([itemId, quantity]) => ({
      menuItem: menuItems.find((i) => i.id === itemId)!,
      quantity,
    }));

    navigate('/waiter/order-detail', {
      state: {
        tableNumber: selectedTable,
        items: orderItems,
      },
    });

    setCart({});
    setSelectedTable(null);
  };

  const filteredItems = menuItems.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(menuItems.map((item) => item.category)));

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* Header */}
      <header className="bg-[#2a2a2a] border-b border-gray-800 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-2xl font-bold text-white">KITCHENCUE</h1>
              <p className="text-sm text-gray-400">Waiter: {waiterName}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                onClick={() => setShowCart(!showCart)}
                className="bg-orange-500 hover:bg-orange-600 text-white border-0 relative"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Cart
                {getCartItemCount() > 0 && (
                  <Badge className="ml-2 bg-white text-orange-500">{getCartItemCount()}</Badge>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="bg-gray-700 hover:bg-gray-600 text-white border-0"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Input
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500"
            />
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Table:</span>
              <Input
                type="number"
                placeholder="#"
                value={selectedTable || ''}
                onChange={(e) => setSelectedTable(e.target.value ? parseInt(e.target.value) : null)}
                className="w-20 bg-[#1a1a1a] border-gray-700 text-white"
                min="1"
              />
            </div>
          </div>
        </div>
      </header>

      {kitchenBusyMode && (
        <div className="bg-yellow-900/30 border-b border-yellow-700/50 px-4 py-3">
          <div className="container mx-auto flex items-center gap-2 text-yellow-400">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-medium">Kitchen is busy! Expect delays on new orders.</span>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        {/* Menu Grid */}
        {categories.map((category) => {
          const categoryItems = filteredItems.filter((item) => item.category === category);
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">{category}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {categoryItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => item.stock > 0 && addToCart(item.id)}
                    disabled={item.stock === 0}
                    className={`relative bg-[#2a2a2a] rounded-xl p-4 text-left transition-all ${
                      item.stock === 0 
                        ? 'opacity-50 cursor-not-allowed' 
                        : 'hover:bg-[#353535] cursor-pointer hover:scale-105'
                    }`}
                  >
                    <div className="absolute top-3 right-3">
                      {item.stock === 0 ? (
                        <Badge className="bg-gray-600 text-white">OUT</Badge>
                      ) : (
                        <Badge className={`${
                          item.stock <= 2 
                            ? 'bg-red-500' 
                            : item.stock <= 5 
                            ? 'bg-orange-500' 
                            : 'bg-green-500'
                        } text-white`}>
                          {item.stock}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="mt-8">
                      <h3 className="text-white font-semibold mb-2">{item.name}</h3>
                      <p className="text-orange-400 font-bold text-lg">${item.price.toFixed(2)}</p>
                    </div>

                    {cart[item.id] && (
                      <div className="mt-3 bg-orange-500/20 border border-orange-500 rounded-lg px-2 py-1 text-center">
                        <span className="text-orange-400 font-semibold text-sm">
                          {cart[item.id]} in cart
                        </span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cart Overlay */}
      {showCart && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowCart(false)}>
          <div className="bg-[#2a2a2a] rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  Table {selectedTable || '—'}: Editing Order
                </h2>
                <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-white">
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
              {Object.keys(cart).length === 0 ? (
                <p className="text-center text-gray-500 py-8">No items in cart</p>
              ) : (
                Object.entries(cart).map(([itemId, quantity]) => {
                  const item = menuItems.find((i) => i.id === itemId);
                  if (!item) return null;
                  return (
                    <div
                      key={itemId}
                      className="flex items-center justify-between bg-[#1a1a1a] rounded-lg p-4"
                    >
                      <div className="flex-1">
                        <p className="text-white font-medium">{quantity} x {item.name}</p>
                        <p className="text-orange-400 text-sm">${item.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(itemId)}
                          className="bg-gray-700 hover:bg-gray-600 text-white border-0"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="text-white font-bold w-8 text-center">{quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToCart(itemId)}
                          disabled={item.stock <= quantity}
                          className="bg-gray-700 hover:bg-gray-600 text-white border-0"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-6 border-t border-gray-700 space-y-4">
              <div className="flex justify-between text-xl font-bold">
                <span className="text-gray-400">Total Amount:</span>
                <span className="text-orange-400">${getCartTotal().toFixed(2)}</span>
              </div>
              
              <div className="flex gap-3">
                <Button
                  onClick={clearCart}
                  disabled={Object.keys(cart).length === 0}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white h-12 text-base"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  CANCEL ORDER
                </Button>
                <Button
                  onClick={handlePlaceOrder}
                  disabled={Object.keys(cart).length === 0 || !selectedTable}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white h-12 text-base"
                >
                  VERIFY AND SEND
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
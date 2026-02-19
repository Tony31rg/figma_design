import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { ArrowLeft, AlertTriangle, Package, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

export function KitchenManagement() {
  const navigate = useNavigate();
  const { menuItems, updateStock, kitchenBusyMode, setKitchenBusyMode } = useApp();
  const [editingStock, setEditingStock] = useState<{ [key: string]: number }>({});

  const handleStockChange = (itemId: string, newStock: number) => {
    setEditingStock((prev) => ({
      ...prev,
      [itemId]: Math.max(0, newStock),
    }));
  };

  const saveStock = (itemId: string) => {
    const newStock = editingStock[itemId];
    if (newStock !== undefined) {
      updateStock(itemId, newStock);
      toast.success('Stock updated');
      setEditingStock((prev) => {
        const updated = { ...prev };
        delete updated[itemId];
        return updated;
      });
    }
  };

  const cancelEdit = (itemId: string) => {
    setEditingStock((prev) => {
      const updated = { ...prev };
      delete updated[itemId];
      return updated;
    });
  };

  const toggleBusyMode = () => {
    setKitchenBusyMode(!kitchenBusyMode);
    toast(
      kitchenBusyMode 
        ? 'Kitchen is now accepting orders' 
        : 'Kitchen marked as BUSY - waiters will be notified',
      {
        icon: kitchenBusyMode ? '✅' : '⚠️',
      }
    );
  };

  const categories = Array.from(new Set(menuItems.map((item) => item.category)));

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* Header */}
      <header className="bg-[#2a2a2a] border-b border-gray-800">
        <div className="container mx-auto px-4 py-4">
          <Button
            onClick={() => navigate('/kitchen/queue')}
            className="mb-3 bg-gray-700 hover:bg-gray-600 text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Kitchen Queue
          </Button>
          <h1 className="text-2xl font-bold text-white">Kitchen Management</h1>
          <p className="text-sm text-gray-400">Control inventory and kitchen status</p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Kitchen Status */}
        <div className="bg-[#2a2a2a] rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Kitchen Status Control
          </h2>
          
          <div className={`flex items-center justify-between p-6 rounded-xl border-2 ${
            kitchenBusyMode 
              ? 'bg-yellow-900/20 border-yellow-600' 
              : 'bg-green-900/20 border-green-600'
          }`}>
            <div>
              <p className="text-white text-xl font-bold mb-2">
                {kitchenBusyMode ? '⚠️ Kitchen is BUSY' : '✅ Kitchen is Ready'}
              </p>
              <p className="text-gray-400">
                {kitchenBusyMode
                  ? 'Waiters will see a delay warning on their screens'
                  : 'Orders are being accepted normally'}
              </p>
            </div>
            <Switch
              checked={kitchenBusyMode}
              onCheckedChange={toggleBusyMode}
              className="scale-150"
            />
          </div>
        </div>

        {/* Inventory Management */}
        <div className="bg-[#2a2a2a] rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Inventory Management
          </h2>

          <div className="space-y-8">
            {categories.map((category) => {
              const categoryItems = menuItems.filter((item) => item.category === category);
              
              return (
                <div key={category}>
                  <h3 className="text-lg font-semibold text-white mb-4 pb-2 border-b border-gray-700">
                    {category}
                  </h3>
                  <div className="grid gap-3">
                    {categoryItems.map((item) => {
                      const isEditing = editingStock.hasOwnProperty(item.id);
                      const currentStock = isEditing ? editingStock[item.id] : item.stock;
                      
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-4 bg-[#1a1a1a] rounded-lg"
                        >
                          <div className="flex-1">
                            <p className="text-white font-semibold text-lg">{item.name}</p>
                            <p className="text-gray-400 text-sm">${item.price.toFixed(2)}</p>
                          </div>

                          <div className="flex items-center gap-4">
                            {!isEditing ? (
                              <>
                                <Badge
                                  className={`min-w-24 justify-center text-white ${
                                    item.stock === 0
                                      ? 'bg-red-600'
                                      : item.stock <= 2
                                      ? 'bg-orange-600'
                                      : 'bg-green-600'
                                  }`}
                                >
                                  {item.stock === 0 ? 'OUT OF STOCK' : `${item.stock} left`}
                                </Badge>
                                <Button
                                  size="sm"
                                  onClick={() => handleStockChange(item.id, item.stock)}
                                  className="bg-gray-700 hover:bg-gray-600 text-white"
                                >
                                  Edit Stock
                                </Button>
                              </>
                            ) : (
                              <>
                                <div className="flex items-center gap-2 bg-[#2a2a2a] rounded-lg p-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleStockChange(item.id, currentStock - 1)}
                                    className="bg-gray-700 hover:bg-gray-600 text-white"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </Button>
                                  <Input
                                    type="number"
                                    value={currentStock}
                                    onChange={(e) =>
                                      handleStockChange(item.id, parseInt(e.target.value) || 0)
                                    }
                                    className="w-20 text-center bg-[#1a1a1a] border-gray-700 text-white"
                                    min="0"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleStockChange(item.id, currentStock + 1)}
                                    className="bg-gray-700 hover:bg-gray-600 text-white"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </Button>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => saveStock(item.id)}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => cancelEdit(item.id)}
                                  className="bg-gray-700 hover:bg-gray-600 text-white"
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#2a2a2a] rounded-xl p-6 mt-6">
          <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
          <div className="flex gap-3">
            <Button
              onClick={() => {
                menuItems.forEach((item) => updateStock(item.id, item.stock + 5));
                toast.success('Added 5 to all items');
              }}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add 5 to All Items
            </Button>
            <Button
              onClick={() => {
                menuItems.forEach((item) => updateStock(item.id, 10));
                toast.success('Reset all stock to 10');
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              Reset All to 10
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
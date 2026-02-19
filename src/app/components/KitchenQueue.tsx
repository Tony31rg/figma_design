import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LogOut, Clock, CheckCircle2, Settings, Timer } from 'lucide-react';

export function KitchenQueue() {
  const navigate = useNavigate();
  const { orders, updateOrderStatus, setUserRole } = useApp();
  const [filter, setFilter] = useState<'all' | 'pending' | 'preparing' | 'completed'>('all');

  const handleLogout = () => {
    setUserRole(null);
    navigate('/');
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  const sortedOrders = [...filteredOrders].sort((a, b) => a.timestamp - b.timestamp);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-orange-500';
      case 'preparing':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3
    });
  };

  const getTimeSince = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const preparingCount = orders.filter(o => o.status === 'preparing').length;
  const completedCount = orders.filter(o => o.status === 'completed').length;

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* Header */}
      <header className="bg-[#2a2a2a] border-b border-gray-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-white">KITCHENCUE</h1>
              <p className="text-sm text-gray-400">Kitchen Admin</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => navigate('/kitchen/management')}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Settings className="w-4 h-4 mr-2" />
                Kitchen Settings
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

          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-[#1a1a1a] rounded-lg p-4 text-center">
              <p className="text-gray-400 text-sm mb-1">Total Orders</p>
              <p className="text-white text-2xl font-bold">{orders.length}</p>
            </div>
            <div className="bg-orange-500/20 border border-orange-500 rounded-lg p-4 text-center">
              <p className="text-orange-400 text-sm mb-1">Pending</p>
              <p className="text-orange-400 text-2xl font-bold">{pendingCount}</p>
            </div>
            <div className="bg-blue-500/20 border border-blue-500 rounded-lg p-4 text-center">
              <p className="text-blue-400 text-sm mb-1">Preparing</p>
              <p className="text-blue-400 text-2xl font-bold">{preparingCount}</p>
            </div>
            <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 text-center">
              <p className="text-green-400 text-sm mb-1">Completed</p>
              <p className="text-green-400 text-2xl font-bold">{completedCount}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Filters */}
        <div className="mb-6 flex gap-2">
          <Button
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'bg-orange-500' : 'bg-gray-700 hover:bg-gray-600'}
          >
            All Orders
          </Button>
          <Button
            onClick={() => setFilter('pending')}
            className={filter === 'pending' ? 'bg-orange-500' : 'bg-gray-700 hover:bg-gray-600'}
          >
            Pending
          </Button>
          <Button
            onClick={() => setFilter('preparing')}
            className={filter === 'preparing' ? 'bg-blue-500' : 'bg-gray-700 hover:bg-gray-600'}
          >
            Preparing
          </Button>
          <Button
            onClick={() => setFilter('completed')}
            className={filter === 'completed' ? 'bg-green-500' : 'bg-gray-700 hover:bg-gray-600'}
          >
            Completed
          </Button>
        </div>

        {/* Orders List */}
        {sortedOrders.length === 0 ? (
          <div className="bg-[#2a2a2a] rounded-xl p-12 text-center">
            <p className="text-gray-500 text-lg">No orders to display</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedOrders.map((order) => (
              <div key={order.id} className="bg-[#2a2a2a] rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-white text-xl font-bold">Table {order.tableNumber}</h3>
                      <Badge className={`${getStatusColor(order.status)} text-white`}>
                        {order.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <Timer className="w-4 h-4" />
                        {formatTimestamp(order.timestamp)}
                      </span>
                      <span>{getTimeSince(order.timestamp)}</span>
                      <span>Waiter: {order.waiterName}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {order.status === 'pending' && (
                      <Button
                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        Start Preparing
                      </Button>
                    )}
                    {order.status === 'preparing' && (
                      <Button
                        onClick={() => updateOrderStatus(order.id, 'completed')}
                        className="bg-green-500 hover:bg-green-600 text-white"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Mark Complete
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="bg-[#1a1a1a] rounded-lg p-3 flex items-center justify-between"
                    >
                      <span className="text-white font-medium">{item.menuItem.name}</span>
                      <Badge variant="outline" className="bg-orange-500/20 text-orange-400 border-orange-500">
                        ×{item.quantity}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
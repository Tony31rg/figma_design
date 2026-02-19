import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

interface LocationState {
  tableNumber: number;
  items: { menuItem: any; quantity: number }[];
}

export function OrderDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addOrder, waiterName } = useApp();
  const [orderPlaced, setOrderPlaced] = React.useState(false);

  const state = location.state as LocationState;

  useEffect(() => {
    if (!state || !state.tableNumber || !state.items) {
      navigate('/waiter/dashboard');
      return;
    }

    if (!orderPlaced) {
      const order = {
        tableNumber: state.tableNumber,
        items: state.items,
        status: 'pending' as const,
        waiterName,
      };
      addOrder(order);
      setOrderPlaced(true);
      toast.success('Order sent to kitchen!');
    }
  }, [state, navigate, addOrder, waiterName, orderPlaced]);

  if (!state) {
    return null;
  }

  const { tableNumber, items } = state;

  const total = items.reduce(
    (sum, item) => sum + item.menuItem.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-4">
      <div className="bg-[#2a2a2a] rounded-2xl max-w-2xl w-full shadow-2xl">
        <div className="p-8 text-center border-b border-gray-700">
          <div className="flex justify-center mb-4">
            <div className="bg-green-500 p-4 rounded-full">
              <CheckCircle className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Order Confirmed!</h1>
          <p className="text-gray-400">Your order has been sent to the kitchen</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="bg-[#1a1a1a] rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-gray-400 text-sm">Table Number</span>
                <p className="text-white text-3xl font-bold">{tableNumber}</p>
              </div>
              <div className="text-right">
                <span className="text-gray-400 text-sm">Time</span>
                <p className="text-white font-medium">{new Date().toLocaleTimeString()}</p>
              </div>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center p-4 bg-[#2a2a2a] rounded-lg"
                >
                  <div>
                    <p className="text-white font-medium">{item.quantity} x {item.menuItem.name}</p>
                    <p className="text-gray-400 text-sm">${item.menuItem.price.toFixed(2)} each</p>
                  </div>
                  <p className="text-orange-400 font-bold text-lg">
                    ${(item.menuItem.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-700 mt-6 pt-6 flex justify-between">
              <span className="text-gray-400 text-lg">Total Amount:</span>
              <span className="text-orange-400 font-bold text-2xl">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-400 text-sm mb-4">
              Served by: <span className="text-white font-medium">{waiterName}</span>
            </p>
            <Button
              onClick={() => navigate('/waiter/dashboard')}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white h-12 text-base"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'waiter' | 'chef' | null;

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
}

export interface Order {
  id: string;
  tableNumber: number;
  items: { menuItem: MenuItem; quantity: number }[];
  timestamp: number;
  status: 'pending' | 'preparing' | 'completed';
  waiterName: string;
}

interface AppContextType {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  waiterName: string;
  setWaiterName: (name: string) => void;
  menuItems: MenuItem[];
  updateStock: (itemId: string, newStock: number) => void;
  decrementStock: (itemId: string, quantity: number) => boolean;
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'timestamp'>) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  kitchenBusyMode: boolean;
  setKitchenBusyMode: (busy: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Special Cake',
    price: 8.99,
    stock: 2,
    category: 'Desserts',
  },
  {
    id: '2',
    name: 'Grilled Salmon',
    price: 18.99,
    stock: 5,
    category: 'Main Course',
  },
  {
    id: '3',
    name: 'Caesar Salad',
    price: 9.99,
    stock: 8,
    category: 'Salads',
  },
  {
    id: '4',
    name: 'Beef Burger',
    price: 12.99,
    stock: 6,
    category: 'Main Course',
  },
  {
    id: '5',
    name: 'Pasta Carbonara',
    price: 14.99,
    stock: 4,
    category: 'Main Course',
  },
  {
    id: '6',
    name: 'Tomato Soup',
    price: 6.99,
    stock: 10,
    category: 'Appetizers',
  },
  {
    id: '7',
    name: 'Chocolate Brownie',
    price: 7.99,
    stock: 3,
    category: 'Desserts',
  },
  {
    id: '8',
    name: 'Greek Salad',
    price: 10.99,
    stock: 7,
    category: 'Salads',
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [waiterName, setWaiterName] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenuItems);
  const [orders, setOrders] = useState<Order[]>([]);
  const [kitchenBusyMode, setKitchenBusyMode] = useState(false);

  const updateStock = (itemId: string, newStock: number) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, stock: Math.max(0, newStock) } : item
      )
    );
  };

  const decrementStock = (itemId: string, quantity: number): boolean => {
    const item = menuItems.find((i) => i.id === itemId);
    if (!item || item.stock < quantity) {
      return false;
    }
    updateStock(itemId, item.stock - quantity);
    return true;
  };

  const addOrder = (order: Omit<Order, 'id' | 'timestamp'>) => {
    const newOrder: Order = {
      ...order,
      id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };
    setOrders((prev) => [...prev, newOrder]);
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        userRole,
        setUserRole,
        waiterName,
        setWaiterName,
        menuItems,
        updateStock,
        decrementStock,
        orders,
        addOrder,
        updateOrderStatus,
        kitchenBusyMode,
        setKitchenBusyMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

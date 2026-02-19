import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router";
import { AppProvider } from "./context/AppContext";
import { LoginScreen } from "./components/LoginScreen";
import { WaiterDashboard } from "./components/WaiterDashboard";
import { OrderDetail } from "./components/OrderDetail";
import { KitchenQueue } from "./components/KitchenQueue";
import { KitchenManagement } from "./components/KitchenManagement";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginScreen />} />
          <Route
            path="/waiter/dashboard"
            element={<WaiterDashboard />}
          />
          <Route
            path="/waiter/order-detail"
            element={<OrderDetail />}
          />
          <Route
            path="/kitchen/queue"
            element={<KitchenQueue />}
          />
          <Route
            path="/kitchen/management"
            element={<KitchenManagement />}
          />
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </AppProvider>
  );
}
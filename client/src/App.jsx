import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CustomerLayout from './pages/CustomerLayout';
import OwnerLayout from './pages/OwnerLayout';
import FoodMenuPage from './pages/FoodMenuPage';
import VoiceBotPage from './pages/VoiceBotPage';
import OrderList from './components/OrderList';
import MenuManager from './components/MenuManager';
import { useToast, ToastContainer } from './components/Toast';
import './index.css';

function ProtectedCustomer({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'owner') return <Navigate to="/dashboard" replace />;
  return children;
}

function ProtectedOwner({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'owner') return <Navigate to="/menu" replace />;
  return children;
}

export default function App() {
  const { toasts, addToast } = useToast();

  return (
    <>
      <Routes>
        {/* Public — always accessible (landing page with context-aware CTAs) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer */}
        <Route path="/" element={<ProtectedCustomer><CustomerLayout /></ProtectedCustomer>}>
          <Route path="menu" element={<FoodMenuPage />} />
          <Route path="order" element={<VoiceBotPage />} />
        </Route>

        {/* Owner */}
        <Route path="/dashboard" element={<ProtectedOwner><OwnerLayout /></ProtectedOwner>}>
          <Route index element={<OrderList addToast={addToast} />} />
          <Route path="menu" element={<MenuManager addToast={addToast} />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer toasts={toasts} />
    </>
  );
}

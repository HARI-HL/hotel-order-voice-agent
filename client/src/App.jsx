import { useState } from 'react';
import './index.css';
import Header from './components/Header';
import OrderList from './components/OrderList';
import MenuManager from './components/MenuManager';
import OrderKiosk from './components/OrderKiosk';
import { useToast, ToastContainer } from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('orders');
  const { toasts, addToast } = useToast();

  return (
    <div className="app-wrapper">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="main-content">
        {activeTab === 'orders' && (
          <OrderList addToast={addToast} />
        )}
        {activeTab === 'menu' && (
          <MenuManager addToast={addToast} />
        )}
        {activeTab === 'kiosk' && (
          <OrderKiosk />
        )}
      </main>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

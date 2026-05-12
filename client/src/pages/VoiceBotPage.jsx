import { useAuth } from '../context/AuthContext';
import OrderKiosk from '../components/OrderKiosk';

export default function VoiceBotPage() {
  const { user } = useAuth();
  return <OrderKiosk userPhone={user?.phone || ''} userName={user?.name || ''} />;
}

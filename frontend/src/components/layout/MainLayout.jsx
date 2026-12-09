import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { AIChatWidget } from '../common/AIChatWidget';
import { ChatNotificationToast } from '../common/ChatNotificationToast';

export const MainLayout = ({ children }) => {
  const location = useLocation();
  const hideChatWidget =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased font-sans selection:bg-blue-600 selection:text-white">
      <Navbar />
      <main key={location.pathname} className="flex-1 radix-page-enter">
        {children || <Outlet />}
      </main>
      <Footer />
      <ChatNotificationToast />
      {!hideChatWidget && <AIChatWidget />}
    </div>
  );
};

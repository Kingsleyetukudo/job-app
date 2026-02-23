import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../navigation/Navbar';
import { useAuthStore } from '../../stores/authStore';

const AppShell = ({ children }) => {
  const location = useLocation();
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="app-shell">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      {!isAuthPage && <Navbar />}
      <main className="page-container">{children}</main>
    </div>
  );
};

export default AppShell;

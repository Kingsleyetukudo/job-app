import { FiBriefcase, FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { APP_NAV_LINKS } from '../../constants/navigation';
import { useAuthStore } from '../../stores/authStore';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <Link className="brand" to="/">
          <FiBriefcase />
          <span>Job Application Assistant</span>
        </Link>

        <button className="menu-btn" type="button" onClick={() => setOpen((v) => !v)}>
          {open ? <FiX /> : <FiMenu />}
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {APP_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              to={item.to}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          {user ? (
            <div className="user-chip">
              <FiUser />
              <span>{user.name}</span>
              <button type="button" className="ghost-btn" onClick={onLogout}>
                <FiLogOut />
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <NavLink className="nav-link" to="/login">
                Login
              </NavLink>
              <NavLink className="solid-btn" to="/register">
                Create account
              </NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;

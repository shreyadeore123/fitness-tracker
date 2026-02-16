import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <div className="brand-logo" />
            <div>
              <div className="brand-text">Fitness Tracker</div>
              <div className="brand-subtitle">Your daily health companion</div>
            </div>
          </div>
          <nav className="nav-links">
            {isAuthenticated && (
              <>
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link-active' : 'nav-link'
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/workouts/new"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link-active' : 'nav-link'
                  }
                >
                  New Workout
                </NavLink>
                <NavLink
                  to="/progress"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link-active' : 'nav-link'
                  }
                >
                  Progress
                </NavLink>
                <NavLink
                  to="/summary"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link-active' : 'nav-link'
                  }
                >
                  Summary
                </NavLink>
              </>
            )}
            {!isAuthenticated && (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link-active' : 'nav-link'
                  }
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link-active' : 'nav-link'
                  }
                >
                  Sign up
                </NavLink>
              </>
            )}
            {isAuthenticated && (
              <button type="button" className="btn-ghost nav-link" onClick={handleLogout}>
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="main">
        <div className="main-inner">
          {isAuthPage ? <div className="login-shell">{children}</div> : children}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>Fitness Tracker</span>
          <span className="text-muted text-xs">Built with Django REST & React</span>
        </div>
      </footer>
    </div>
  );
};

export default Layout;


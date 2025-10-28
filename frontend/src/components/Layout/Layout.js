import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  FiHome, FiUsers, FiMenu, FiX, FiFileText, FiCheckSquare 
} from 'react-icons/fi';
import './Layout.css';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: FiHome },
    { path: '/proformas', label: 'Proformas', icon: FiFileText },
    { path: '/proyectos', label: 'Aprobación Artes', icon: FiCheckSquare },
    { path: '/clientes', label: 'Clientes', icon: FiUsers },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">
            {sidebarOpen ? 'Aprobación de Artes' : 'AA'}
          </h2>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <item.icon className="nav-icon" />
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="main-wrapper">
        {/* Header */}
        <header className="header">
          <button
            className="btn-toggle-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <FiX /> : <FiMenu />}
          </button>

          <div className="header-right">
            <div className="user-info">
              <span className="user-name">Departamento Técnico</span>
              <div className="user-avatar">DT</div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="main-content">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="footer">
          <p>© 2025 Sistema de Aprobación de Artes - Departamento Técnico de Insumos</p>
        </footer>
      </div>
    </div>
  );
};

export default Layout;


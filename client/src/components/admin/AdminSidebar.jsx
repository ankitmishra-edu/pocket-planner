import React from 'react';
import { Role } from '../../constants/roles';
import './AdminSidebar.css';

const AdminSidebar = ({ activeTab, onTabChange, userRole }) => {
  const isSuperAdmin = userRole === Role.SuperAdmin;
  
  // Menu items with visibility control
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', visible: true },
    { id: 'organizations', label: 'Organizations', icon: 'business', visible: isSuperAdmin },
    { id: 'users', label: 'Users', icon: 'people', visible: true },
    { id: 'requests', label: 'Manage Requests', icon: 'assignment', visible: true }
  ];

  return (
    <aside className="admin-sidebar">
      <nav className="sidebar-nav">
        <ul>
          {menuItems
            .filter(item => item.visible)
            .map(item => (
              <li 
                key={item.id}
                className={activeTab === item.id ? 'active' : ''}
                onClick={() => onTabChange(item.id)}
              >
                <span className="nav-icon material-icons">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </li>
            ))
          }
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;

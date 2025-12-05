import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../constants/roles';
import './AdminHeader.css';

const AdminHeader = () => {
  const { currentUser, logout } = useAuth();

  const roleLabel = currentUser?.role === Role.SuperAdmin 
    ? 'Super Admin' 
    : 'Organization Admin';
  
  return (
    <header className="admin-header">
      <div className="admin-logo">
        <h1>Pocket Planner</h1>
        <span className="admin-badge">{roleLabel}</span>
      </div>
      <div className="admin-user">
        <span className="user-greeting">Welcome, {currentUser?.name}</span>
        <button onClick={logout} className="logout-btn">Logout</button>
      </div>
    </header>
  );
};

export default AdminHeader;

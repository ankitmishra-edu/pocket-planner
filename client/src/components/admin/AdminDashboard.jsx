import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../constants/roles';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';
import OrganizationPanel from './OrganizationPanel';
import UsersPanel from './UsersPanel';
import RequestsPanel from './RequestsPanel';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalOrganizations: 0,
    totalUsers: 0,
    pendingRequests: 0
  });
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Redirect if not admin or superadmin
  useEffect(() => {
    if (!currentUser || (currentUser.role !== Role.Admin && currentUser.role !== Role.SuperAdmin)) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        // Get counts for dashboard
        let pendingRequestsCount = 0;
        let totalUsersCount = 0;
        let totalOrganizationsCount = 0;

        // Get pending requests count
        const requestsRes = await axios.get('/api/registration-requests?status=Pending', { headers });
        pendingRequestsCount = requestsRes.data.length;

        if (currentUser.role === Role.SuperAdmin) {
          // SuperAdmin sees all users and organizations
          const usersRes = await axios.get('/api/users', { headers });
          totalUsersCount = usersRes.data.length;

          const orgsRes = await axios.get('/api/organizations', { headers });
          totalOrganizationsCount = orgsRes.data.length;
        } else {
          // Admin sees users in their organization
          const usersRes = await axios.get(`/api/user-roles/organization/${currentUser.organizationId}`, { headers });
          totalUsersCount = usersRes.data.length;
          
          // Admin only sees their own organization
          totalOrganizationsCount = 1;
        }

        setStats({
          totalOrganizations: totalOrganizationsCount,
          totalUsers: totalUsersCount,
          pendingRequests: pendingRequestsCount
        });
      } catch (error) {
        console.error('Error fetching admin dashboard stats:', error);
      }
    };

    if (currentUser) {
      fetchStats();
    }
  }, [currentUser]);

  // Handle tab changes
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Render appropriate panel based on active tab
  const renderActivePanel = () => {
    switch (activeTab) {
      case 'organizations':
        return <OrganizationPanel />;
      case 'users':
        return <UsersPanel />;
      case 'requests':
        return <RequestsPanel />;
      default:
        return (
          <div className="dashboard-summary">
            <h2>Admin Dashboard</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Organizations</h3>
                <div className="stat-value">{stats.totalOrganizations}</div>
              </div>
              <div className="stat-card">
                <h3>Total Users</h3>
                <div className="stat-value">{stats.totalUsers}</div>
              </div>
              <div className="stat-card">
                <h3>Pending Requests</h3>
                <div className="stat-value">{stats.pendingRequests}</div>
                {stats.pendingRequests > 0 && (
                  <button 
                    className="view-requests-btn"
                    onClick={() => handleTabChange('requests')}
                  >
                    View Requests
                  </button>
                )}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="admin-dashboard">
      <AdminHeader />
      <div className="admin-content">
        <AdminSidebar 
          activeTab={activeTab} 
          onTabChange={handleTabChange}
          userRole={currentUser?.role}
        />
        <main className="admin-main">
          {renderActivePanel()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../constants/roles';
import MemberRegistration from './MemberRegistration';
import './UsersPanel.css';

const UsersPanel = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [activeRole, setActiveRole] = useState('all');
  
  const { currentUser } = useAuth();
  const isSuperAdmin = currentUser?.role === Role.SuperAdmin;

  useEffect(() => {
    fetchUsers();
  }, [activeRole]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      let url = '/api/users';
      
      // For non-SuperAdmins, fetch only users from their organization
      if (!isSuperAdmin) {
        url = `/api/user-roles/organization/${currentUser.organizationId}`;
      }
      
      // Add role filter if active
      if (activeRole !== 'all') {
        url += `?role=${activeRole}`;
      }
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUsers(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.put(
        `/api/user-roles/${userId}/role`,
        { role: newRole },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Update local state
      setUsers(users.map(user => 
        user._id === userId ? { ...user, role: newRole } : user
      ));
      
    } catch (err) {
      alert(`Failed to update user role: ${err.response?.data?.message || err.message}`);
      console.error('Error updating user role:', err);
    }
  };

  // Get available roles for the current user to assign
  const getAvailableRoles = () => {
    if (isSuperAdmin) {
      return Object.values(Role);
    } else {
      // Admins can only set users to Member role
      return [Role.Member];
    }
  };

  // Determine if the current user can edit a specific user's role
  const canEditRole = (user) => {
    // Cannot edit your own role
    if (user._id === currentUser._id) {
      return false;
    }
    
    if (isSuperAdmin) {
      return true;
    }
    
    // Admins can only edit Member roles, not other Admins
    if (currentUser.role === Role.Admin && user.role !== Role.Admin) {
      return true;
    }
    
    return false;
  };

  if (showAddMember) {
    return (
      <div className="users-panel">
        <div className="panel-header">
          <h2>Add New Member</h2>
          <button 
            className="back-btn" 
            onClick={() => setShowAddMember(false)}
          >
            Back to User List
          </button>
        </div>
        <MemberRegistration />
      </div>
    );
  }

  return (
    <div className="users-panel">
      <div className="panel-header">
        <h2>Manage Users</h2>
        <button 
          className="add-member-btn" 
          onClick={() => setShowAddMember(true)}
        >
          Add New Member
        </button>
      </div>

      <div className="role-filters">
        <button 
          className={activeRole === 'all' ? 'active' : ''} 
          onClick={() => setActiveRole('all')}
        >
          All
        </button>
        {Object.values(Role).map(role => (
          <button 
            key={role} 
            className={activeRole === role ? 'active' : ''} 
            onClick={() => setActiveRole(role)}
          >
            {role}s
          </button>
        ))}
      </div>
      
      {loading ? (
        <div className="loading">Loading users...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : users.length === 0 ? (
        <div className="no-users">No users found.</div>
      ) : (
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id} className={user._id === currentUser._id ? 'current-user' : ''}>
                  <td>
                    {user.name}
                    {user._id === currentUser._id && <span className="you-badge">You</span>}
                  </td>
                  <td>{user.email}</td>
                  <td className={`role ${user.role.toLowerCase()}`}>{user.role}</td>
                  <td>
                    {canEditRole(user) ? (
                      <div className="role-select">
                        <select 
                          value={user.role}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                        >
                          {getAvailableRoles().map(role => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="no-action">No actions available</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UsersPanel;

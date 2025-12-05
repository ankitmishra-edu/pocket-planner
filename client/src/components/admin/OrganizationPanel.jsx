import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './OrganizationPanel.css';

const OrganizationPanel = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingOrg, setEditingOrg] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    website: '',
    description: ''
  });

  const { currentUser } = useAuth();

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await axios.get('/api/organizations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setOrganizations(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch organizations');
      console.error('Error fetching organizations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (org) => {
    setEditingOrg(org);
    setFormData({
      name: org.name,
      address: org.address || '',
      phone: org.phone || '',
      website: org.website || '',
      description: org.description || ''
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      
      await axios.put(
        `/api/organizations/${editingOrg._id}`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Update the local state with new data
      setOrganizations(organizations.map(org => 
        org._id === editingOrg._id ? { ...org, ...formData } : org
      ));
      
      // Clear editing state
      setEditingOrg(null);
      
    } catch (err) {
      alert(`Failed to update organization: ${err.response?.data?.message || err.message}`);
      console.error('Error updating organization:', err);
    }
  };

  const handleCancel = () => {
    setEditingOrg(null);
  };

  const handleDelete = async (orgId) => {
    if (!window.confirm('Are you sure you want to delete this organization? This action cannot be undone.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      
      await axios.delete(`/api/organizations/${orgId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Update the local state by removing the deleted org
      setOrganizations(organizations.filter(org => org._id !== orgId));
      
    } catch (err) {
      alert(`Failed to delete organization: ${err.response?.data?.message || err.message}`);
      console.error('Error deleting organization:', err);
    }
  };

  if (loading) {
    return <div className="loading">Loading organizations...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (editingOrg) {
    return (
      <div className="organization-panel">
        <h2>Edit Organization</h2>
        <form onSubmit={handleSubmit} className="edit-org-form">
          <div className="form-group">
            <label htmlFor="name">Organization Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="website">Website</label>
              <input
                type="text"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
            ></textarea>
          </div>
          
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="save-btn">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="organization-panel">
      <h2>Manage Organizations</h2>
      
      {organizations.length === 0 ? (
        <div className="no-orgs">No organizations found.</div>
      ) : (
        <div className="org-list">
          {organizations.map(org => (
            <div key={org._id} className="org-card">
              <h3>{org.name}</h3>
              
              <div className="org-info">
                {org.address && <p><strong>Address:</strong> {org.address}</p>}
                {org.phone && <p><strong>Phone:</strong> {org.phone}</p>}
                {org.website && <p><strong>Website:</strong> {org.website}</p>}
                {org.description && (
                  <div className="org-description">
                    <strong>Description:</strong>
                    <p>{org.description}</p>
                  </div>
                )}
                <p><strong>Created:</strong> {new Date(org.createdAt).toLocaleDateString()}</p>
              </div>
              
              <div className="org-actions">
                <button 
                  onClick={() => handleEdit(org)}
                  className="edit-btn"
                >
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(org._id)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrganizationPanel;

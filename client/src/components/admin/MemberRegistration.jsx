import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './MemberRegistration.css';

const MemberRegistration = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { currentUser } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate form
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');

      // Submit member registration request
      const response = await axios.post(
        '/api/registration-requests/member', 
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          // Use the current user's organization ID
          organizationId: currentUser.organizationId
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Show success message
      setSuccess(true);

      // Clear form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      });

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit member registration request');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="member-registration-success">
        <h2>Member Registration Request Submitted!</h2>
        <div className="success-message">
          <p>
            The registration request has been submitted successfully. 
            An organization admin will review and approve the request.
          </p>
        </div>
        <button 
          onClick={() => setSuccess(false)} 
          className="new-member-btn"
        >
          Register Another Member
        </button>
      </div>
    );
  }

  return (
    <div className="member-registration-container">
      <h2>Register New Member</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="member-registration-form">
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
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
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="form-group">
          <p className="member-registration-note">
            <strong>Note:</strong> This will create a registration request that needs to be 
            approved by an organization admin before the member can access the system.
          </p>
        </div>
        
        <div className="form-actions">
          <button 
            type="submit" 
            className="register-btn"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Registration Request'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MemberRegistration;

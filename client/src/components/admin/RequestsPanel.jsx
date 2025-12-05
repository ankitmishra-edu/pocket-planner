import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { RequestType, RequestStatus } from '../../constants/requestTypes';
import './RequestsPanel.css';

const RequestsPanel = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');
  const { currentUser } = useAuth();

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await axios.get(
        `/api/registration-requests?status=${activeTab.toUpperCase()}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setRequests(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch registration requests');
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (requestId, action, rejectionReason = '') => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.post(
        `/api/registration-requests/${requestId}/process`,
        {
          action,
          rejectionReason
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Refresh the list
      fetchRequests();
    } catch (err) {
      alert(`Failed to ${action} request: ${err.response?.data?.message || err.message}`);
      console.error(`Error ${action}ing request:`, err);
    }
  };

  const handleApprove = (requestId) => {
    if (window.confirm('Are you sure you want to approve this request?')) {
      handleProcess(requestId, 'approve');
    }
  };

  const handleReject = (requestId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      handleProcess(requestId, 'reject', reason);
    }
  };

  const getRequestTypeLabel = (type) => {
    return type === RequestType.OrganizationRegistration 
      ? 'New Organization' 
      : 'New Member';
  };

  const renderRequestList = () => {
    if (loading) {
      return <div className="loading">Loading requests...</div>;
    }

    if (error) {
      return <div className="error">{error}</div>;
    }

    if (requests.length === 0) {
      return (
        <div className="no-requests">
          No {activeTab} requests found.
        </div>
      );
    }

    return (
      <div className="request-list">
        {requests.map(request => (
          <div key={request._id} className="request-card">
            <div className="request-header">
              <span className={`request-type ${request.type.toLowerCase()}`}>
                {getRequestTypeLabel(request.type)}
              </span>
              <span className={`request-status ${request.status.toLowerCase()}`}>
                {request.status}
              </span>
            </div>

            <div className="request-details">
              <h3>{request.name} <span className="request-email">&lt;{request.email}&gt;</span></h3>
              
              {request.type === RequestType.OrganizationRegistration && (
                <div className="org-details">
                  <p><strong>Organization:</strong> {request.organizationName}</p>
                  {request.organizationDetails?.address && (
                    <p><strong>Address:</strong> {request.organizationDetails.address}</p>
                  )}
                  {request.organizationDetails?.phone && (
                    <p><strong>Phone:</strong> {request.organizationDetails.phone}</p>
                  )}
                  {request.organizationDetails?.website && (
                    <p><strong>Website:</strong> {request.organizationDetails.website}</p>
                  )}
                </div>
              )}

              {request.type === RequestType.MemberAddition && (
                <p><strong>Organization:</strong> {request.organizationId?.name || 'Unknown'}</p>
              )}

              <p><strong>Requested:</strong> {new Date(request.requestedAt).toLocaleString()}</p>

              {request.status !== RequestStatus.Pending && (
                <>
                  <p>
                    <strong>Processed:</strong> {new Date(request.processedAt).toLocaleString()} 
                    by {request.processedBy?.name || 'Unknown'}
                  </p>
                  
                  {request.status === RequestStatus.Rejected && request.rejectionReason && (
                    <div className="rejection-reason">
                      <strong>Rejection Reason:</strong>
                      <p>{request.rejectionReason}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {request.status === RequestStatus.Pending && (
              <div className="request-actions">
                <button 
                  className="approve-btn" 
                  onClick={() => handleApprove(request._id)}
                >
                  Approve
                </button>
                <button 
                  className="reject-btn"
                  onClick={() => handleReject(request._id)}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="requests-panel">
      <h2>Manage Registration Requests</h2>
      
      <div className="request-tabs">
        <button 
          className={activeTab === 'pending' ? 'active' : ''}
          onClick={() => setActiveTab('pending')}
        >
          Pending
        </button>
        <button 
          className={activeTab === 'approved' ? 'active' : ''}
          onClick={() => setActiveTab('approved')}
        >
          Approved
        </button>
        <button 
          className={activeTab === 'rejected' ? 'active' : ''}
          onClick={() => setActiveTab('rejected')}
        >
          Rejected
        </button>
      </div>

      {renderRequestList()}
    </div>
  );
};

export default RequestsPanel;

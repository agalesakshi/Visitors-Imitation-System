import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './VisitorRequests.css';

const VisitorsRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/admin/visitor-requests', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setRequests(res.data);
    } catch (err) {
      console.error('❌ Failed to fetch requests:', err.message);
      alert('Could not load visitor requests');
    }
  };

  const handleAccept = async (id) => {
    try {
      await axios.put(`http://localhost:8000/api/admin/visitor-requests/${id}`, {
        status: 'accepted'
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      alert('✅ Request accepted and sent to supervisor');
      fetchRequests(); // refresh list
    } catch (err) {
      console.error('❌ Accept failed:', err.message);
      alert('Failed to accept request');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      await axios.put(`http://localhost:8000/api/admin/visitor-requests/${id}`, {
        status: 'rejected',
        reason
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      alert('❌ Request rejected');
      fetchRequests();
    } catch (err) {
      console.error('❌ Reject failed:', err.message);
      alert('Failed to reject request');
    }
  };

  return (
    <div className="visitor-requests-container">
      <h2>Visitor Requests</h2>

      {requests.length === 0 ? (
        <p>No visitor requests found.</p>
      ) : (
        <table className="visitor-table">
          <thead>
            <tr>
              <th>Visitor Name</th>
              <th>Email</th>
              <th>Purpose</th>
              <th>Requested By</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req._id}>
                <td>{req.visitorName}</td>
                <td>{req.visitorEmail}</td>
                <td>{req.visitPurpose}</td>
                <td>{req.employeeId?.name}</td>
                <td>{req.status}</td>
                <td>
                  {req.status === 'pending' ? (
                    <>
                      <button className="accept-btn" onClick={() => handleAccept(req._id)}>Accept</button>
                      <button className="reject-btn" onClick={() => handleReject(req._id)}>Reject</button>
                    </>
                  ) : (
                    <span>{req.status === 'accepted' ? '✅ Accepted' : '❌ Rejected'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default VisitorsRequests;

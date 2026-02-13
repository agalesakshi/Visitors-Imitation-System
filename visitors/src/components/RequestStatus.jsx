import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API from '../services/api'; // optional; may be undefined
import './RequestStatus.css';

const RequestStatus = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'accepted' | 'rejected'
  const [error, setError] = useState('');

  // Helper to choose http client + url
  const getClientAndUrl = (qs = '') => {
    // If you have an API instance that already sets baseURL to '/api' or backend,
    // use it and call endpoint relative to that base like '/employee/request-status'
    if (API && typeof API.get === 'function') {
      return { client: API, url: `/employee/request-status${qs}` };
    }

    // Fallback: use axios and full absolute URL (adjust host/port if needed)
    const backendBase = process.env.REACT_APP_API_ORIGIN || 'http://localhost:8000/api';
    return { client: axios, url: `${backendBase}/employee/request-status${qs}` };
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const qs = filter === 'all' ? '' : `?status=${filter}`;
      const { client, url } = getClientAndUrl(qs);

      let res;
      if (client === API) {
        // API instance presumably already handles Authorization header
        res = await client.get(url);
      } else {
        // raw axios: include auth header manually
        const token = localStorage.getItem('token');
        res = await client.get(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
      }

      setRequests(res.data || []);
    } catch (err) {
      console.error('Failed to fetch request status:', err);

      // Prefer server error message if available
      const serverMsg = err.response?.data?.error || err.response?.data?.message;
      // If 401/403 show specific message
      if (err.response?.status === 401) {
        setError('Unauthorized. Please login again.');
      } else if (err.response?.status === 404) {
        setError('Endpoint not found on server (404). Check backend route.');
      } else {
        setError(serverMsg || 'Failed to fetch. Check console for details.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="request-status-container">
      <div className="rs-header">
        <h2>Request Status</h2>
        <div className="rs-controls">
          <label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">Accepted & Rejected</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <button onClick={fetchRequests} className="rs-refresh">Refresh</button>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="rs-error">{error}</p>}
      {!loading && !error && requests.length === 0 && <p>No requests found.</p>}

      {!loading && requests.length > 0 && (
        <div className="rs-table-wrap">
          <table className="rs-table">
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Contact</th>
                <th>Purpose</th>
                <th>Visit Date</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req._id}>
                  <td>{req.visitorName}</td>
                  <td>
                    {req.visitorEmail || '—'}
                    <div className="small">{req.visitorPhone || ''}</div>
                  </td>
                  <td>{req.visitPurpose || '-'}</td>
                  <td>{req.visitDate ? new Date(req.visitDate).toLocaleString() : '-'}</td>
                  <td>
                    <span className={`rs-badge rs-${req.status}`}>{req.status}</span>
                  </td>
                  <td>{req.status === 'rejected' ? (req.rejectionReason || '—') : '-'}</td>
                  <td>
                    {req.idProof ? (
                      <a
                        href={`${(process.env.REACT_APP_API_ORIGIN || 'http://localhost:8000')}/uploads/${req.idProof}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        ID
                      </a>
                    ) : '—'}
                    {req.status === 'accepted' && (
                      <button
                        className="rs-action"
                        onClick={() => alert('Check-in flow or details')}
                      >
                        Check-in
                      </button>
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

export default RequestStatus;

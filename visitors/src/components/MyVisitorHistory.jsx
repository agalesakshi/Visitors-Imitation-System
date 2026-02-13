import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './MyVisitorHistory.css'; // Optional

const MyVisitorHistory = () => {
  const [myRequests, setMyRequests] = useState([]);

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/employee/visitor-history', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setMyRequests(res.data);
    } catch (err) {
      console.error('❌ Error fetching my requests:', err.message);
    }
  };

  return (
    <div className="my-visitor-history">
      <h2>My Visitor Requests</h2>
      {myRequests.length === 0 ? (
        <p>No requests made yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Visitor Name</th>
              <th>Email</th>
              <th>Date</th>
              <th>Status</th>
              <th>ID Proof</th>
              <th>Rejection Reason</th>
            </tr>
          </thead>
          <tbody>
            {myRequests.map((req) => (
              <tr key={req._id}>
                <td>{req.visitorName}</td>
                <td>{req.visitorEmail}</td>
                <td>{new Date(req.visitDate).toLocaleString()}</td>
                <td>{req.status}</td>
                <td>
                  {req.idProof ? (
                    <a
                      href={`http://localhost:8000/uploads/${req.idProof}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View
                    </a>
                  ) : (
                    'N/A'
                  )}
                </td>
                <td>{req.status === 'rejected' ? req.rejectionReason : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyVisitorHistory;

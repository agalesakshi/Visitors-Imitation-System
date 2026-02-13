// components/RescheduleRequestForm.jsx
import React, { useState } from 'react';
import axios from 'axios';
import API from '../services/api'; // Adjust the import path as necessary

const RescheduleRequestForm = () => {
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [message, setMessage] = useState('');

  const handleReschedule = async (e) => {
    e.preventDefault();

    try {
      const response = await API.put('/employee/reschedule', { visitorEmail, visitDate, newDate, newTime },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      setMessage(response.data.message);
    } catch (error) {
      console.error('Error rescheduling:', error);
      setMessage(
        error.response?.data?.error || 'Something went wrong while rescheduling'
      );
    }
  };

  return (
    <div className="reschedule-form">
      <h3>Reschedule Visitor Request</h3>
      <form onSubmit={handleReschedule}>
        <input
          type="email"
          placeholder="Visitor Email"
          value={visitorEmail}
          onChange={(e) => setVisitorEmail(e.target.value)}
          required
        />
        <input
          type="date"
          placeholder="Original Visit Date"
          value={visitDate}
          onChange={(e) => setVisitDate(e.target.value)}
          required
        />
        <input
          type="date"
          placeholder="New Visit Date"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          required
        />
        <input
          type="time"
          placeholder="New Visit Time"
          value={newTime}
          onChange={(e) => setNewTime(e.target.value)}
          required
        />
        <button type="submit">Reschedule</button>
      </form>
      {message && <p style={{ marginTop: '10px', color: 'green' }}>{message}</p>}
    </div>
  );
};

export default RescheduleRequestForm;

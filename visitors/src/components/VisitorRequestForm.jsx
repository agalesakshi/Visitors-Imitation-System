import React, { useState } from 'react';
import axios from 'axios';
import './VisitorRequestForm.css'; // (optional) create for styling

const VisitorRequestForm = () => {
  const [formData, setFormData] = useState({
    visitorName: '',
    visitorEmail: '',
    visitPurpose: '',
    visitDate: '',
    idProof: null,
  });

  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    if (e.target.name === 'idProof') {
      setFormData({ ...formData, idProof: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append('visitorName', formData.visitorName);
      data.append('visitorEmail', formData.visitorEmail);
      data.append('visitPurpose', formData.visitPurpose);
      data.append('visitDate', formData.visitDate);
      if (formData.idProof) data.append('idProof', formData.idProof);

      const token = localStorage.getItem('token'); // Assuming JWT is stored

      const res = await axios.post(
        'http://localhost:8000/api/employee/visitor-request',
        data,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage('Visitor request submitted successfully!');
      setFormData({
        visitorName: '',
        visitorEmail: '',
        visitPurpose: '',
        visitDate: '',
        idProof: null,
      });
    } catch (err) {
      console.error(err);
      setMessage('Failed to submit visitor request.');
    }
  };

  return (
    <div className="visitor-form-container">
      <h2>Create Visitor Intimation</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <input
          type="text"
          name="visitorName"
          placeholder="Visitor Name"
          value={formData.visitorName}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="visitorEmail"
          placeholder="Visitor Email"
          value={formData.visitorEmail}
          onChange={handleChange}
          required
        />
        <textarea
          name="visitPurpose"
          placeholder="Purpose of Visit"
          value={formData.visitPurpose}
          onChange={handleChange}
          required
        ></textarea>
        <input
          type="datetime-local"
          name="visitDate"
          value={formData.visitDate}
          onChange={handleChange}
          required
        />
        <input type="file" name="idProof" onChange={handleChange} />
        <button type="submit">Send Request</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
};

export default VisitorRequestForm;

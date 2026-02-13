import React, { useEffect, useState } from 'react';
import './Admin.css';
import './Sidebar.css';
import Sidebar from './Sidebar';
import API from '../services/api';  // 👈 your custom axios instance (adjust the path as needed)

const AdminDashboard = () => {
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [activeEmployees, setActiveEmployees] = useState(0);
  const [visitorRequests, setVisitorRequests] = useState(0);

  const fetchDashboardData = async () => {
    try {
      const empRes = await API.get('/admin/employee-counts');
      const visitorRes = await API.get('/admin/visitor-request-count');

      setTotalEmployees(Number(empRes.data.totalEmployees));
      setActiveEmployees(Number(empRes.data.activeEmployees));
      setVisitorRequests(Number(visitorRes.data.visitorRequests));
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 10000); // refresh every 10s

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="admin-container">
      <Sidebar />
      <div className="main-content">
        <h1>Admin Dashboard</h1>
        <div className="stats-grid">
          <div className="card">
            <h3>Total Employees</h3>
            <p>{totalEmployees}</p>
          </div>
          <div className="card">
            <h3>Active Employees</h3>
            <p>{activeEmployees}</p>
          </div>
          <div className="card">
            <h3>Visitor Requests</h3>
            <p>{visitorRequests}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

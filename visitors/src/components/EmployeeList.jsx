import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './EmployeeList.css';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/admin/employees', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setEmployees(res.data);
    } catch (err) {
      console.error('❌ Error fetching employees:', err.message);
      alert('Failed to load employees');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await axios.patch(`http://localhost:8000/api/admin/employee/${id}/toggle`, {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      fetchEmployees();
    } catch (err) {
      console.error('❌ Failed to toggle status:', err.message);
      alert('Failed to toggle status');
    }
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;

    try {
      await axios.delete(`http://localhost:8000/api/admin/employee/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      fetchEmployees();
    } catch (err) {
      console.error('❌ Failed to delete employee:', err.message);
      alert('Failed to delete employee');
    }
  };

  const filteredEmployees = employees.filter(emp =>
    (emp.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (emp.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="employee-list-container">
      <h2>Employee List</h2>

      <input
        type="text"
        placeholder="Search by name or email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-bar"
      />

      {filteredEmployees.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table className="employee-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Status</th>
              <th>Toggle</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((emp) => (
              <tr key={emp._id}>
                <td>{emp.name}</td>
                <td>{emp.email}</td>
                <td>{emp.department}</td>
                <td>{emp.status}</td>
                <td>
                  <button className="toggle-btn" onClick={() => toggleStatus(emp._id)}>
                    {emp.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
                <td>
                  <button className="delete-btn" onClick={() => deleteEmployee(emp._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default EmployeeList;

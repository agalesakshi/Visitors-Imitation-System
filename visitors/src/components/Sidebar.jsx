import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  UserPlus,
  Users,
  ClipboardList,
  LogOut,
  ShieldCheck,
  Briefcase
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-title">
        {role} Panel
      </div>

      <nav className="sidebar-nav">
        <Link to={`/${role}`} className="sidebar-link">
          <Home size={20} /> Dashboard
        </Link>

        {role === 'admin' && (
          <>
            <Link to="/admin/add-employee" className="sidebar-link">
              <UserPlus size={20} /> Add Employee
            </Link>
            <Link to="/admin/employees" className="sidebar-link">
              <Users size={20} /> Employees List
            </Link>
            <Link to="/admin/requests" className="sidebar-link">
              <ClipboardList size={20} /> Visitor Requests
            </Link>
          </>
        )}

        {role === 'employee' && (
          <Link to="/employee/requests" className="sidebar-link">
            <Briefcase size={20} /> My Requests
          </Link>
        )}

        {role === 'supervisor' && (
          <Link to="/supervisor/requests" className="sidebar-link">
            <ShieldCheck size={20} /> Approve Visitors
          </Link>
        )}
      </nav>

      <button onClick={handleLogout} className="sidebar-logout">
        <LogOut size={20} /> Logout
      </button>
    </div>
  );
};

export default Sidebar;

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LoginPage from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import EmployeeDashboard from "./components/EmployeeDashboard";
import SupervisorDashboard from "./components/SupervisorDashboard";
import AddEmployee from "./components/AddEmployee";
import EmployeeList from "./components/EmployeeList"; // 👈 Import added
import VisitorsRequests from "./components/VisitorsRequests";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/add-employee" element={<AddEmployee />} />
        <Route path="/admin/employees" element={<EmployeeList />} /> {/* 👈 Added this line */}
        <Route path="/admin/requests" element={<VisitorsRequests />} />

        {/* Other Roles */}
        <Route path="/employee" element={<EmployeeDashboard   />} />
        <Route path="/supervisor" element={<SupervisorDashboard />} />

        {/* Catch-all route */}
        <Route path="*" element={<h1>404 - Page Not Found</h1>} />
      </Routes>
    </Router>
  );
}

export default App;

import React from 'react';
import './EmployeeSidebar.css';

const EmployeeSidebar = ({ setActiveComponent }) => {
  return (
    <div className="employee-sidebar">
      <ul>
      <li onClick={() => {
  console.log("Clicked: Visitor Request");
  setActiveComponent('visitorRequest');
}}>
  Visitor Request Form
</li>

        <li onClick={() => setActiveComponent('visitorHistory')}>My Visitor History</li>
        <li onClick={() => setActiveComponent('reschedule')}>Reschedule Requests</li>
        <li onClick={() => setActiveComponent('requestStatus')}>Request Status</li>
      </ul>
    </div>
  );
};

export default EmployeeSidebar;

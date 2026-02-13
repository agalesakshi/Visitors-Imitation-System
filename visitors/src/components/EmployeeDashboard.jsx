import React, { useState } from 'react';
import EmployeeSidebar from './EmployeeSidebar';
import VisitorRequestForm from './VisitorRequestForm';
import MyVisitorHistory from './MyVisitorHistory';
import RescheduleRequest from './RescheduleRequest';
import RequestStatus from './RequestStatus';
import './EmployeeDashboard.css';

const EmployeeDashboard = () => {
  const [activeComponent, setActiveComponent] = useState('visitorRequest');

  const renderComponent = () => {
    switch (activeComponent) {
      case 'visitorRequest':
        return <VisitorRequestForm />;
      case 'visitorHistory':
        return <MyVisitorHistory />;
      case 'reschedule':
        return <RescheduleRequest />;
      case 'requestStatus':
        return <RequestStatus />;
      default:
        return <VisitorRequestForm />;
    }
  };

  return (
    <div className="employee-dashboard">
      <EmployeeSidebar setActiveComponent={setActiveComponent} />
      <div className="dashboard-content">{renderComponent()}</div>
    </div>
  );
};

export default EmployeeDashboard;

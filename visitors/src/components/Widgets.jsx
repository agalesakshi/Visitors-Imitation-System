import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, CheckCircle, ClipboardList } from 'lucide-react';

const Widgets = () => {
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [activeEmployees, setActiveEmployees] = useState(0);
  const [visitorRequests, setVisitorRequests] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch employee list
        const empRes = await axios.get('http://localhost:8000/api/admin/employees');
        const employees = empRes.data.employees || [];

        setTotalEmployees(employees.length);
        setActiveEmployees(employees.filter(emp => emp.status === 'active').length);

        // 2. Fetch visitor requests
        const visitorRes = await axios.get('http://localhost:8000/api/admin/visitor-requests');
        const requests = visitorRes.data.requests || [];

        setVisitorRequests(requests.length);
      } catch (error) {
        console.error("Error fetching widget data:", error.message);
      }
    };

    fetchData();
  }, []);

  const widgetsData = [
    {
      title: 'Total Employees',
      count: totalEmployees,
      icon: <Users className="w-6 h-6 text-blue-500" />,
      bg: 'bg-blue-800',
    },
    {
      title: 'Active Employees',
      count: activeEmployees,
      icon: <CheckCircle className="w-6 h-6 text-green-500" />,
      bg: 'bg-green-800',
    },
    {
      title: 'Visitor Requests',
      count: visitorRequests,
      icon: <ClipboardList className="w-6 h-6 text-yellow-500" />,
      bg: 'bg-yellow-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {widgetsData.map((widget, index) => (
        <div
          key={index}
          className={`rounded-xl shadow-lg p-6 flex items-center justify-between ${widget.bg}`}
        >
          <div>
            <h3 className="text-xl font-semibold">{widget.title}</h3>
            <p className="text-3xl font-bold mt-2">{widget.count}</p>
          </div>
          <div>{widget.icon}</div>
        </div>
      ))}
    </div>
  );
};

export default Widgets;

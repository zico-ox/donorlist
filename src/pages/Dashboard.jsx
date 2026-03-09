import React from 'react';
import { useNavigate } from 'react-router-dom';
import DonationForm from '../components/DonationForm';

const Dashboard = () => {
  const navigate = useNavigate();

  const handleDonationAdded = () => {
    // Optional: Navigate to list after submission or just show alert
    if (window.confirm("Donation added successfully! Do you want to view the list?")) {
      navigate('/donations');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Dashboard</h2>
        <button
          onClick={() => navigate('/donations')}
          className="bg-white hover:bg-slate-50 text-indigo-600 border border-indigo-200 font-semibold py-2 px-4 rounded-lg shadow-sm transition-all flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
          View Donation List
        </button>
      </div>
      <DonationForm onDonationAdded={handleDonationAdded} />
    </div>
  );
};

export default Dashboard;
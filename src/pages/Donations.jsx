import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import { useNavigate } from 'react-router-dom';
import DonationTable from '../components/DonationTable';

const Donations = () => {
  const [donations, setDonations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const donationsRef = ref(db, 'donations');
    const unsubscribe = onValue(donationsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const donationList = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        donationList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setDonations(donationList);
      } else {
        setDonations([]);
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="hidden md:block bg-white text-slate-800 px-6 py-4 shadow-sm sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
            <h1 className="text-xl font-bold tracking-tight">All Donations</h1>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-200"
          >
            Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-8">
        <DonationTable donations={donations} />
      </div>
    </div>
  );
};

export default Donations;
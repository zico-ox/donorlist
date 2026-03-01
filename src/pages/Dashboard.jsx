import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { signOut } from 'firebase/auth';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import DonationForm from '../components/DonationForm';

const Dashboard = () => {
  const [donations, setDonations] = useState([]);
  const [totals, setTotals] = useState({ INR: 0, SAR: 0, AED: 0 });
  const navigate = useNavigate();

  // Fetch data from Firebase Realtime Database
  useEffect(() => {
    const donationsRef = ref(db, 'donations');
    
    // onValue sets up a real-time listener
    const unsubscribe = onValue(donationsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convert object of objects to array of objects
        const donationList = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));

        // Sort by date (Latest first)
        donationList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setDonations(donationList);
        calculateTotals(donationList);
      } else {
        setDonations([]);
        setTotals({ INR: 0, SAR: 0, AED: 0 });
      }
    });

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, []);

  // Calculate total amounts per currency
  const calculateTotals = (list) => {
    const newTotals = { INR: 0, SAR: 0, AED: 0 };
    list.forEach((item) => {
      const currency = item.paymentDetails?.currency;
      const amount = parseFloat(item.paymentDetails?.paid) || 0;
      
      if (newTotals[currency] !== undefined) {
        newTotals[currency] += amount;
      }
    });
    setTotals(newTotals);
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-700">
      {/* Navbar */}
      <nav className="hidden md:block bg-white/80 backdrop-blur-md text-slate-800 px-6 py-4 shadow-sm sticky top-0 z-50 border-b border-slate-200/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">D</div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">Donation Manager</h1>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => navigate('/donations')}
              className="bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-600 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border border-slate-200 shadow-sm hover:shadow hover:border-indigo-100"
            >
              View All Donations
            </button>
            <button 
              onClick={handleLogout}
              className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md hover:shadow-lg hover:shadow-slate-200"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-white to-indigo-50/50 p-6 rounded-2xl shadow-sm border border-indigo-100/50 hover:shadow-md transition-all duration-300 group hover:-translate-y-1">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Entries</p>
                <p className="text-3xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{donations.length}</p>
              </div>
              <div className="p-3 bg-indigo-100/50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-white to-emerald-50/50 p-6 rounded-2xl shadow-sm border border-emerald-100/50 hover:shadow-md transition-all duration-300 group hover:-translate-y-1">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Collected (INR)</p>
                <p className="text-3xl font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">₹ {totals.INR.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-emerald-100/50 rounded-xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                <span className="text-lg font-bold">₹</span>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-white to-violet-50/50 p-6 rounded-2xl shadow-sm border border-violet-100/50 hover:shadow-md transition-all duration-300 group hover:-translate-y-1">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Collected (SAR)</p>
                <p className="text-3xl font-bold text-slate-800 group-hover:text-violet-600 transition-colors">﷼ {totals.SAR.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-violet-100/50 rounded-xl text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-all duration-300">
                <span className="text-lg font-bold">﷼</span>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-white to-amber-50/50 p-6 rounded-2xl shadow-sm border border-amber-100/50 hover:shadow-md transition-all duration-300 group hover:-translate-y-1">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Collected (AED)</p>
                <p className="text-3xl font-bold text-slate-800 group-hover:text-amber-600 transition-colors">د.إ {totals.AED.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-amber-100/50 rounded-xl text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300">
                <span className="text-lg font-bold">د.إ</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex justify-center">
          <div className="w-full max-w-5xl p-2 md:p-0">
            <DonationForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

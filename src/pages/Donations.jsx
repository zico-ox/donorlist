import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DonationTable from '../components/DonationTable';
import { getDonations } from '../services/sheetApi';

const Donations = () => {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDonations = async () => {
      setIsLoading(true);
      try {
        const data = await getDonations();
        const dataArray = Array.isArray(data) ? data : (data.data || []);
        setDonations(dataArray.reverse());
      } catch (err) {
        setError('Failed to fetch donations.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDonations();
  }, []);

  const handleViewDetails = (donation) => {
    setSelectedDonation(donation);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="hidden md:block bg-white text-slate-800 px-6 py-4 shadow-sm sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">All Donations</h1>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>}
        <DonationTable donations={donations} isLoading={isLoading} onViewDetails={handleViewDetails} />
      </div>

      {/* View Details Modal */}
      {selectedDonation && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-opacity">
          <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto transform transition-all scale-100 flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-slate-50/80 backdrop-blur z-10">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Donation Details</h3>
                <p className="text-sm text-slate-500">
                  Date: {new Date(selectedDonation.timestamp).toLocaleString()}
                </p>
              </div>
              <button onClick={() => setSelectedDonation(null)} className="text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full p-2 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 md:p-8 flex-grow bg-white">
              <div className="grid md:grid-cols-5 gap-8">
                {/* Left Column */}
                <div className="md:col-span-3 space-y-8">
                  {/* Donor Info */}
                  <div>
                    <h4 className="text-base font-semibold text-slate-600 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-slate-400"><path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.095a1.23 1.23 0 0 0 .41-1.412A9.99 9.99 0 0 0 10 12c-2.31 0-4.438.784-6.131 2.095Z" /></svg>
                      Donor Information
                    </h4>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <dt className="text-slate-500">Name</dt><dd className="font-medium text-slate-800">{selectedDonation.nameInReceipt}</dd>
                      <dt className="text-slate-500">Phone</dt><dd className="font-medium text-slate-800">{selectedDonation.phone}</dd>
                      <dt className="text-slate-500">Place</dt><dd className="font-medium text-slate-800">{selectedDonation.place || '-'}</dd>
                      <dt className="text-slate-500">Sponsor</dt><dd className="font-medium text-slate-800">{selectedDonation.sponsorName || '-'}</dd>
                      <dt className="text-slate-500">Language</dt><dd className="font-medium text-slate-800">{selectedDonation.language}</dd>
                    </dl>
                  </div>

                  {/* Donation Info */}
                  <div>
                    <h4 className="text-base font-semibold text-slate-600 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-slate-400"><path d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2ZM10 15a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15ZM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM15.657 5.404a.75.75 0 1 0-1.06-1.06l-1.061 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM6.464 14.596a.75.75 0 1 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM18 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 18 10ZM5 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 5 10ZM14.596 6.464a.75.75 0 1 0 1.06-1.06l-1.06-1.06a.75.75 0 0 0-1.06 1.06l1.06 1.06ZM5.404 15.657a.75.75 0 1 0 1.06-1.06l-1.06-1.06a.75.75 0 0 0-1.06 1.06l1.06 1.06Z" /></svg>
                      Donation Details
                    </h4>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <dt className="text-slate-500">Towards</dt><dd className="font-medium text-slate-800">{selectedDonation.item}</dd>
                      <dt className="text-slate-500">Unit</dt><dd className="font-medium text-slate-800">{selectedDonation.unit || '-'}</dd>
                      <dt className="text-slate-500">Period</dt><dd className="font-medium text-slate-800">{selectedDonation.periodOfJoin}</dd>
                      <dt className="text-slate-500">Reminder</dt><dd className="font-medium text-slate-800">{selectedDonation.reminderMode}</dd>
                    </dl>
                  </div>

                  {/* Remarks */}
                  {selectedDonation.remarks && (
                    <div>
                      <h4 className="text-base font-semibold text-slate-600 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-slate-400"><path fillRule="evenodd" d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 3.988 1 5.442V10.5C1 12.232 2.232 13.5 4 13.5h1.5a.5.5 0 0 1 0 1H4a2.5 2.5 0 0 0-2.5 2.5V18a.5.5 0 0 0 .5.5h15a.5.5 0 0 0 .5-.5v-1.5A2.5 2.5 0 0 0 16 14.5h-1.5a.5.5 0 0 1 0-1H16c1.768 0 3-1.268 3-3V5.442c0-1.454-.993-2.687-2.43-2.918C14.43.18 12.236 0 10 0Z" clipRule="evenodd" /></svg>
                        Remarks
                      </h4>
                      <p className="mt-2 text-sm text-slate-600 bg-slate-100 p-3 rounded-lg border border-slate-200">{selectedDonation.remarks}</p>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="md:col-span-2 bg-slate-100 rounded-xl p-6 border border-slate-200 self-start">
                  <h4 className="text-base font-semibold text-slate-600 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-slate-400"><path d="M2.5 4A1.5 1.5 0 0 0 1 5.5v1.25a.75.75 0 0 0 1.5 0V5.5a.5.5 0 0 1 .5-.5h15a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-.5.5h-3.25a.75.75 0 0 0 0 1.5h3.25A1.5 1.5 0 0 0 19 14V5.5A1.5 1.5 0 0 0 17.5 4h-15Z" /><path d="M2 9.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-1ZM4 13.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-1Z" /></svg>
                    Payment Summary
                  </h4>
                  <div className="mt-4 space-y-4">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm text-slate-500">Total Amount</span>
                      <span className="text-2xl font-bold text-slate-800">₹{selectedDonation.amount || 0}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm text-slate-500">Paid</span>
                      <span className="text-lg font-medium text-emerald-600">₹{selectedDonation.paid || 0}</span>
                    </div>
                    <div className="border-t border-slate-200 my-2"></div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm text-slate-500">Balance Due</span>
                      <span className="text-lg font-bold text-amber-600">₹{selectedDonation.balance || 0}</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-200">
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <dt className="text-slate-500">Pay Mode</dt><dd className="font-medium text-slate-800">{selectedDonation.mode}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-end gap-3 sticky bottom-0">
              <button onClick={() => setSelectedDonation(null)} className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors">
                Close
              </button>
              <button 
                onClick={() => {
                  navigate('/', { state: { donationToEdit: selectedDonation } });
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors"
              >
                Edit Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Donations;
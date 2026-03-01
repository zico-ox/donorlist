import React, { useState } from 'react';
import { ref, remove } from 'firebase/database';
import { db } from '../firebase';
import DonationForm from './DonationForm';

const DonationTable = ({ donations }) => {
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [viewMode, setViewMode] = useState(null); // 'view' or 'edit' or null

  const handleView = (donation) => {
    setSelectedDonation(donation);
    setViewMode('view');
  };

  const handleEdit = (donation) => {
    setSelectedDonation(donation);
    setViewMode('edit');
  };

  const closeModal = () => {
    setViewMode(null);
    setSelectedDonation(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      try {
        const donationRef = ref(db, `donations/${id}`);
        await remove(donationRef);
      } catch (error) {
        console.error("Error deleting donation:", error);
        alert("Failed to delete donation.");
      }
    }
  };

  return (
    <>
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Donor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {donations.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-4 text-center text-sm text-slate-500">
                  No donations found.
                </td>
              </tr>
            ) : (
              donations.map((donation) => (
                <tr key={donation.id} className="hover:bg-slate-50/80 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {donation.createdAt ? new Date(donation.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900">{donation.donorInfo?.nameInReceipt || 'Unknown'}</div>
                    <div className="text-xs text-slate-500">{donation.donorInfo?.phone}</div>
                    {donation.donorInfo?.place && <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">{donation.donorInfo?.place}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    <div className="font-medium text-slate-800">{donation.donationDetails?.items}</div>
                    <div className="text-xs px-2 py-0.5 rounded-full bg-slate-100 inline-block mt-1 text-slate-600">{donation.donationDetails?.periodOfJoin}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-indigo-900">
                      {donation.paymentDetails?.amount} {donation.paymentDetails?.currency}
                    </div>
                    <div className="text-xs text-slate-500">
                      Paid: {donation.paymentDetails?.paid}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${
                      (donation.paymentDetails?.balance || 0) <= 0 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {(donation.paymentDetails?.balance || 0) <= 0 ? 'Fully Paid' : `Bal: ${donation.paymentDetails?.balance}`}
                    </span>
                    <div className="text-xs text-slate-400 mt-1">{donation.paymentDetails?.mode}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                    <button 
                      onClick={() => handleView(donation)}
                      className="text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-all shadow-sm hover:shadow"
                      title="View"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleEdit(donation)}
                      className="text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 p-2 rounded-lg transition-all shadow-sm hover:shadow"
                      title="Edit"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDelete(donation.id)} 
                      className="text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 p-2 rounded-lg transition-all shadow-sm hover:shadow"
                      title="Delete"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.11 0 00-7.5 0" />
                      </svg>
                    </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* View Modal */}
    {viewMode === 'view' && selectedDonation && (
      <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-opacity">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all scale-100">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Donation Details</h3>
              <p className="text-sm text-slate-500">ID: {selectedDonation.id}</p>
            </div>
            <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full p-2 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                <h4 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                  Donor Info
                </h4>
                <p><span className="text-slate-500 text-sm">Name:</span> <span className="font-medium">{selectedDonation.donorInfo?.nameInReceipt}</span></p>
                <p><span className="text-slate-500 text-sm">Phone:</span> {selectedDonation.donorInfo?.phone}</p>
                <p><span className="text-slate-500 text-sm">Place:</span> {selectedDonation.donorInfo?.place}</p>
                <p><span className="text-slate-500 text-sm">Sponsor:</span> {selectedDonation.donorInfo?.sponsorName}</p>
                <p><span className="text-slate-500 text-sm">Language:</span> {selectedDonation.donorInfo?.language}</p>
              </div>
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                <h4 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" /></svg>
                  Donation Info
                </h4>
                <p><span className="text-slate-500 text-sm">Item:</span> {selectedDonation.donationDetails?.items}</p>
                <p><span className="text-slate-500 text-sm">Unit:</span> {selectedDonation.donationDetails?.unit}</p>
                <p><span className="text-slate-500 text-sm">Period:</span> {selectedDonation.donationDetails?.periodOfJoin}</p>
                <p><span className="text-slate-500 text-sm">Date:</span> {new Date(selectedDonation.createdAt).toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                <h4 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" /></svg>
                  Payment
                </h4>
                <p><span className="text-slate-500 text-sm">Amount:</span> {selectedDonation.paymentDetails?.amount} {selectedDonation.paymentDetails?.currency}</p>
                <p><span className="text-slate-500 text-sm">Paid:</span> {selectedDonation.paymentDetails?.paid}</p>
                <p><span className="text-slate-500 text-sm">Balance:</span> {selectedDonation.paymentDetails?.balance}</p>
                <p><span className="text-slate-500 text-sm">Mode:</span> {selectedDonation.paymentDetails?.mode}</p>
              </div>
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                <h4 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /><path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" /></svg>
                  Communication
                </h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {Object.entries(selectedDonation.communication || {}).map(([key, val]) => (
                    key !== 'reminderMode' && (
                      <div key={key} className="flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 ${val ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      </div>
                    )
                  ))}
                </div>
                <p className="mt-3 pt-2 border-t border-slate-200"><span className="text-slate-500 text-sm">Reminder:</span> {selectedDonation.communication?.reminderMode}</p>
              </div>
            </div>
            {selectedDonation.remarks && (
              <div className="bg-amber-50 p-5 rounded-xl border border-amber-100">
                <h4 className="font-semibold text-amber-800 mb-1">Remarks</h4>
                <p className="text-amber-900 text-sm">{selectedDonation.remarks}</p>
              </div>
            )}
          </div>
          <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button onClick={closeModal} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg font-medium transition-colors shadow-sm">Close</button>
          </div>
        </div>
      </div>
    )}

    {/* Edit Modal */}
    {viewMode === 'edit' && selectedDonation && (
      <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-opacity">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto transform transition-all scale-100">
          <DonationForm 
            existingData={selectedDonation} 
            onSuccess={closeModal} 
            onCancel={closeModal} 
          />
        </div>
      </div>
    )}
    </>
  );
};

export default DonationTable;
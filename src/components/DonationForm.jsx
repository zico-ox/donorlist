import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { addDonation } from '../services/sheetApi';

const DonationForm = ({ onDonationAdded }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const donationToEdit = location.state?.donationToEdit;

  const initialFormState = {
    donorInfo: {
      place: '',
      sponsorName: '',
      nameInReceipt: '',
      phone: '',
      language: 'Malayalam'
    },
    donationDetails: {
      unit: '',
      items: 'Food',
      periodOfJoin: 'One Time'
    },
    paymentDetails: {
      amount: '',
      paid: '',
      balance: 0,
      mode: 'Cash'
    },
    remarks: '',
    reminderMode: 'WhatsApp'
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (donationToEdit) {
      setIsEditMode(true);
      setFormData({
        donorInfo: {
          place: donationToEdit.place || '',
          sponsorName: donationToEdit.sponsorName || '',
          nameInReceipt: donationToEdit.nameInReceipt || '',
          phone: donationToEdit.phone || '',
          language: donationToEdit.language || 'Malayalam',
        },
        donationDetails: {
          unit: donationToEdit.unit || '',
          items: donationToEdit.item || 'Food',
          periodOfJoin: donationToEdit.periodOfJoin || 'One Time',
        },
        paymentDetails: {
          amount: donationToEdit.amount || '',
          paid: donationToEdit.paid || '',
          balance: donationToEdit.balance || 0,
          mode: donationToEdit.mode || 'Cash',
        },
        remarks: donationToEdit.remarks || '',
        reminderMode: donationToEdit.reminderMode || 'WhatsApp',
      });
    }
  }, [donationToEdit]);
  // Auto-calculate balance whenever amount or paid amount changes.
  useEffect(() => {
    const amount = parseFloat(formData.paymentDetails.amount) || 0;
    const paid = parseFloat(formData.paymentDetails.paid) || 0;
    setFormData(prev => ({
      ...prev,
      paymentDetails: {
        ...prev.paymentDetails,
        balance: amount - paid
      }
    }));
  }, [formData.paymentDetails.amount, formData.paymentDetails.paid]);

  // A single handler for all form inputs.
  // It can update nested state properties based on the 'section' argument.
  const handleChange = (section, field, value) => {
    if (section === 'root') {
      setFormData(prev => ({ ...prev, [field]: value }));
    } else {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // The Google Sheet API expects a flat object.
    // We flatten the form's state before sending.
    const submissionData = {
      // If in edit mode, we need to include an identifier, like the timestamp or a unique ID.
      // This is crucial for the backend to know which row to update.
      // We'll use the original timestamp as the unique identifier.
      rowIdentifier: isEditMode ? donationToEdit.timestamp : null,
      action: isEditMode ? 'update' : 'add',
      // This assumes your sheet and API can handle updates.
      timestamp: new Date().toISOString(),
      place: formData.donorInfo.place,
      sponsorName: formData.donorInfo.sponsorName,
      nameInReceipt: formData.donorInfo.nameInReceipt,
      phone: formData.donorInfo.phone,
      language: formData.donorInfo.language,
      unit: formData.donationDetails.unit,
      item: formData.donationDetails.items, // API expects 'item'
      periodOfJoin: formData.donationDetails.periodOfJoin,
      amount: formData.paymentDetails.amount,
      paid: formData.paymentDetails.paid,
      balance: formData.paymentDetails.balance,
      mode: formData.paymentDetails.mode,
      remarks: formData.remarks,
      reminderMode: formData.reminderMode,
    };

    try {
      // The addDonation function will now handle both add and update
      // based on the 'action' property in submissionData.
      await addDonation(submissionData);
      alert(isEditMode ? 'Donation updated successfully!' : 'Donation added successfully!');

      setFormData(initialFormState); // Reset form on success
      setIsEditMode(false);
      // Clear location state after submission
      navigate('.', { replace: true }); 
      if (onDonationAdded) {
        onDonationAdded(); // Notify parent to refresh data or navigate
      }
    } catch (error) {
      console.error("Error saving donation: ", error);
      alert('Error saving donation. See console for details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this entry? This cannot be undone.")) {
        setIsSubmitting(true);
        try {
            const submissionData = {
                action: 'delete',
                rowIdentifier: donationToEdit.timestamp, // Use timestamp to find the row
            };
            await addDonation(submissionData); // Re-using addDonation for all actions
            alert('Donation deleted successfully!');
            setFormData(initialFormState);
            setIsEditMode(false);
            navigate('.', { replace: true });
            if (onDonationAdded) onDonationAdded();
        } catch (error) {
            console.error("Error deleting donation: ", error);
            alert('Error deleting donation. See console for details.');
        } finally {
            setIsSubmitting(false);
        }
    }
  }

  const handleClose = () => {
    setIsEditMode(false);
    setFormData(initialFormState);
    navigate('.', { replace: true, state: {} });
  };

  // Reusing Tailwind CSS classes for a consistent UI
  const inputClass = "block w-full rounded-lg border-slate-300 border shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2.5 px-3 transition-all duration-200 ease-in-out text-slate-700 placeholder-slate-400";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";
  const sectionHeaderClass = "text-lg font-semibold text-slate-800 border-b border-slate-200 pb-3 mb-3 md:mb-5 flex items-center gap-2";
  const numberBadgeClass = "flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold";

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-8 relative">
      {isEditMode && (
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
          title="Cancel Edit"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{isEditMode ? 'Edit Donation' : 'New Donation'}</h2>
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* SECTION 1: Donor Information */}
      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>1</span> Donor Information
        </h3>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Name in Receipt <span className="text-red-500">*</span></label>
            <input type="text" className={inputClass} value={formData.donorInfo.nameInReceipt} onChange={(e) => handleChange('donorInfo', 'nameInReceipt', e.target.value)} required placeholder="Enter donor name" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Phone <span className="text-red-500">*</span></label>
              <input type="tel" className={inputClass} value={formData.donorInfo.phone} onChange={(e) => handleChange('donorInfo', 'phone', e.target.value)} required placeholder="Mobile number" />
            </div>
            <div>
              <label className={labelClass}>Place</label>
              <input type="text" className={inputClass} value={formData.donorInfo.place} onChange={(e) => handleChange('donorInfo', 'place', e.target.value)} placeholder="City/Location" />
            </div>
          </div>
          <div>
            <label className={labelClass}>Sponsor Name</label>
            <input type="text" className={inputClass} value={formData.donorInfo.sponsorName} onChange={(e) => handleChange('donorInfo', 'sponsorName', e.target.value)} placeholder="Optional" />
          </div>
          <div>
            <label className={labelClass}>Language</label>
            <select className={inputClass} value={formData.donorInfo.language} onChange={(e) => handleChange('donorInfo', 'language', e.target.value)}>
              <option value="Malayalam">Malayalam</option>
              <option value="English">English</option>
              <option value="Arabic">Arabic</option>
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 2: Donation Details */}
      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>2</span> Donation Details
        </h3>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Items / Towards</label>
            <select className={inputClass} value={formData.donationDetails.items} onChange={(e) => handleChange('donationDetails', 'items', e.target.value)}>
              <option value="Building">Building</option>
              <option value="Orphanage">Orphanage</option>
              <option value="Food">Food</option>
              <option value="Education">Education</option>
              <option value="Medical">Medical</option>
              <option value="Water Project">Water Project</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Unit</label>
              <input type="text" className={inputClass} value={formData.donationDetails.unit} onChange={(e) => handleChange('donationDetails', 'unit', e.target.value)} placeholder="e.g. 10kg, 1 item" />
            </div>
            <div>
              <label className={labelClass}>Period</label>
              <select className={inputClass} value={formData.donationDetails.periodOfJoin} onChange={(e) => handleChange('donationDetails', 'periodOfJoin', e.target.value)}>
                <option value="One Time">One Time</option>
                <option value="Monthly">Monthly</option>
                <option value="3 Months">3 Months</option>
                <option value="6 Months">6 Months</option>
                <option value="1 Year">1 Year</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* SECTION 3: Payment Details */}
      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>3</span> Payment Details
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Total Amount <span className="text-red-500">*</span></label>
              <input type="number" className={inputClass} value={formData.paymentDetails.amount} onChange={(e) => handleChange('paymentDetails', 'amount', e.target.value)} required placeholder="0.00" />
            </div>
            <div>
              <label className={labelClass}>Paid Amount <span className="text-red-500">*</span></label>
              <input type="number" className={inputClass} value={formData.paymentDetails.paid} onChange={(e) => handleChange('paymentDetails', 'paid', e.target.value)} required placeholder="0.00" />
            </div>
          </div>
          <div>
            <label className={labelClass}>Payment Mode</label>
            <select className={inputClass} value={formData.paymentDetails.mode} onChange={(e) => handleChange('paymentDetails', 'mode', e.target.value)}>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Online">Online</option>
            </select>
          </div>
          <div className={`p-3 rounded-lg border ${formData.paymentDetails.balance > 0 ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Balance Due</span>
              <span className="text-lg font-bold">₹ {formData.paymentDetails.balance}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: Additional Info */}
      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>4</span> Additional Info
        </h3>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Preferred Reminder Mode</label>
            <select className={inputClass} value={formData.reminderMode} onChange={(e) => handleChange('root', 'reminderMode', e.target.value)}>
              <option value="WhatsApp">WhatsApp</option>
              <option value="SMS">SMS</option>
              <option value="Call">Call</option>
              <option value="Email">Email</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Remarks</label>
            <textarea placeholder="Add any additional notes here..." className={inputClass + " h-24 resize-none"} value={formData.remarks} onChange={(e) => handleChange('root', 'remarks', e.target.value)}></textarea>
          </div>
        </div>
      </div>
      </div>

      <div className="flex gap-4 pt-6 border-t border-slate-100">
        {isEditMode ? (
          <>
            <button type="button" onClick={handleDelete} disabled={isSubmitting} className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition-all disabled:bg-red-400">
              Delete Entry
            </button>
            <button type="submit" disabled={isSubmitting} className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-all disabled:bg-indigo-400">
              {isSubmitting ? 'Updating...' : 'Update Entry'}
            </button>
          </>
        ) : (
          <button type="submit" disabled={isSubmitting} className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 disabled:bg-indigo-400 disabled:cursor-not-allowed">
            {isSubmitting ? 'Submitting...' : 'Add Donation'}
          </button>
        )}
      </div>
    </form>
  );
};

export default DonationForm;
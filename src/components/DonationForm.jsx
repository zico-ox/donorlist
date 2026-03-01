import React, { useState, useEffect } from 'react';
import { ref, push, set, update } from 'firebase/database';
import { db } from '../firebase';

const DonationForm = ({ existingData, onSuccess, onCancel }) => {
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
      currency: 'INR',
      paid: '',
      balance: 0,
      mode: 'Cash'
    },
    communication: {
      reminderMode: 'WhatsApp',
      labelSaved: false,
      contactSaved: false,
      tnxMessageSent: false,
      tnxLetterSent: false,
      duaSent: false,
      documentSent: false
    },
    remarks: ''
  };

  const [formData, setFormData] = useState(initialFormState);

  // Load existing data if provided (Edit Mode)
  useEffect(() => {
    if (existingData) {
      setFormData(existingData);
    } else {
      setFormData(initialFormState);
    }
  }, [existingData]);

  // Auto-calculate balance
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
    try {
      if (existingData && existingData.id) {
        // Update existing donation
        const donationRef = ref(db, `donations/${existingData.id}`);
        const { id, ...dataToUpdate } = formData; // Exclude ID from data
        await update(donationRef, dataToUpdate);
        alert('Donation updated successfully!');
      } else {
        // Create new donation
        const donationsRef = ref(db, 'donations');
        const newDonationRef = push(donationsRef);
        await set(newDonationRef, {
          ...formData,
          createdAt: new Date().toISOString()
        });
        setFormData(initialFormState);
        alert('Donation added successfully!');
      }
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Error saving donation: ", error);
      alert('Error saving donation');
    }
  };

  const inputClass = "block w-full rounded-lg border-slate-300 border shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2.5 px-3 transition-all duration-200 ease-in-out text-slate-700 placeholder-slate-400";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";
  const sectionHeaderClass = "text-lg font-semibold text-slate-800 border-b border-slate-200 pb-3 mb-5 flex items-center gap-2";
  const numberBadgeClass = "flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold";

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 space-y-8">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{existingData ? 'Edit Donation' : 'New Donation'}</h2>
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* SECTION 1: Donor Information */}
      <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>1</span> Donor Information
        </h3>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Name in Receipt <span className="text-red-500">*</span></label>
            <input type="text" className={inputClass} value={formData.donorInfo.nameInReceipt} onChange={(e) => handleChange('donorInfo', 'nameInReceipt', e.target.value)} required placeholder="Enter donor name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
      <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Unit</label>
              <input type="text" className={inputClass} value={formData.donationDetails.unit} onChange={(e) => handleChange('donationDetails', 'unit', e.target.value)} placeholder="e.g. 10kg" />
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
      <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>3</span> Payment Details
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className={labelClass}>Total Amount <span className="text-red-500">*</span></label>
              <input type="number" className={inputClass} value={formData.paymentDetails.amount} onChange={(e) => handleChange('paymentDetails', 'amount', e.target.value)} required placeholder="0.00" />
            </div>
            <div>
              <label className={labelClass}>Currency</label>
              <select className={inputClass} value={formData.paymentDetails.currency} onChange={(e) => handleChange('paymentDetails', 'currency', e.target.value)}>
                <option value="INR">INR</option>
                <option value="SAR">SAR</option>
                <option value="AED">AED</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Paid Amount <span className="text-red-500">*</span></label>
              <input type="number" className={inputClass} value={formData.paymentDetails.paid} onChange={(e) => handleChange('paymentDetails', 'paid', e.target.value)} required placeholder="0.00" />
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
          </div>
          <div className={`p-3 rounded-lg border ${formData.paymentDetails.balance > 0 ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Balance Due</span>
              <span className="text-lg font-bold">{formData.paymentDetails.balance}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: Communication & Follow-up */}
      <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>4</span> Communication
        </h3>
        <div className="mb-4">
          <label className={labelClass}>Preferred Reminder Mode</label>
          <select className={inputClass} value={formData.communication.reminderMode} onChange={(e) => handleChange('communication', 'reminderMode', e.target.value)}>
            <option value="WhatsApp">WhatsApp</option>
            <option value="SMS">SMS</option>
            <option value="Call">Call</option>
            <option value="Email">Email</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Label Saved', key: 'labelSaved' },
            { label: 'Contact Saved', key: 'contactSaved' },
            { label: 'TNX Msg Sent', key: 'tnxMessageSent' },
            { label: 'TNX Letter Sent', key: 'tnxLetterSent' },
            { label: 'Dua Sent', key: 'duaSent' },
            { label: 'Doc Sent', key: 'documentSent' }
          ].map(({ label, key }) => (
            <label key={key} className="flex items-center space-x-2 text-sm text-slate-600">
              <input type="checkbox" checked={formData.communication[key]} onChange={(e) => handleChange('communication', key, e.target.checked)} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
      </div>

      {/* SECTION 5: Additional Information */}
      <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>5</span> Remarks
        </h3>
        <textarea placeholder="Add any additional notes here..." className={inputClass + " h-24 resize-none"} value={formData.remarks} onChange={(e) => handleChange('root', 'remarks', e.target.value)}></textarea>
      </div>

      <div className="flex gap-4 pt-4 border-t border-slate-100">
        {onCancel && (
          <button type="button" onClick={onCancel} className="w-full py-3 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg transition-all shadow-sm">
            Cancel
          </button>
        )}
        <button type="submit" className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
          {existingData ? 'Update Donation' : 'Add Donation'}
        </button>
      </div>
    </form>
  );
};

export default DonationForm;
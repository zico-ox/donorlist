import React, { useState, useEffect } from 'react';
import { ref, push, set, update, onValue } from 'firebase/database';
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
  const [showWhatsAppPopup, setShowWhatsAppPopup] = useState(false);
  const [lastDonation, setLastDonation] = useState(null);
  const [availablePlaces, setAvailablePlaces] = useState([]);
  const [filteredPlaces, setFilteredPlaces] = useState([]);
  const [showPlaceSuggestions, setShowPlaceSuggestions] = useState(false);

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

  // Fetch existing places for autocomplete
  useEffect(() => {
    const donationsRef = ref(db, 'donations');
    const unsubscribe = onValue(donationsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const places = new Set();
        Object.values(data).forEach(donation => {
          if (donation.donorInfo?.place) {
            places.add(donation.donorInfo.place);
          }
        });
        setAvailablePlaces(Array.from(places).sort());
      }
    });
    return () => unsubscribe();
  }, []);

  const handleChange = (section, field, value) => {
    // Autocomplete logic for Place
    if (section === 'donorInfo' && field === 'place') {
      if (value) {
        const filtered = availablePlaces.filter(place => 
          place.toLowerCase().startsWith(value.toLowerCase())
        );
        setFilteredPlaces(filtered);
        setShowPlaceSuggestions(true);
      } else {
        setShowPlaceSuggestions(false);
      }
    }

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

  const handlePlaceSelect = (place) => {
    setFormData(prev => ({
      ...prev,
      donorInfo: {
        ...prev.donorInfo,
        place: place
      }
    }));
    setShowPlaceSuggestions(false);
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
        
        // Store details for WhatsApp popup before clearing form
        setLastDonation({
          name: formData.donorInfo.nameInReceipt,
          phone: formData.donorInfo.phone,
          amount: formData.paymentDetails.amount,
          currency: formData.paymentDetails.currency
        });

        setFormData(initialFormState);
        setShowWhatsAppPopup(true);
      }
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Error saving donation: ", error);
      alert('Error saving donation');
    }
  };

  const handleSendWhatsApp = () => {
    if (!lastDonation) return;
    const { phone, name, amount, currency } = lastDonation;
    // Remove non-digit characters for the URL
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    
    const message = `Dear *${name.toUpperCase()}*,\n\nWe gratefully acknowledge receipt of your donation of *${currency} ${amount}*. Thank you for your generous support.\n\nSincerely,\n*Donation Manager*`;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    
    window.open(url, '_blank');
    setShowWhatsAppPopup(false);
  };

  const inputClass = "block w-full rounded-lg border-slate-300 border shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2.5 px-3 transition-all duration-200 ease-in-out text-slate-700 placeholder-slate-400";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";
  const sectionHeaderClass = "text-lg font-semibold text-slate-800 border-b border-slate-200 pb-3 mb-3 md:mb-5 flex items-center gap-2";
  const numberBadgeClass = "flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold";

  return (
    <>
    {/* WhatsApp Success Popup */}
    {showWhatsAppPopup && (
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full transform transition-all scale-100 border border-slate-100">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-green-600">
                <path fillRule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.097-.168.276-.08.435 1.187 2.32 2.992 4.125 5.312 5.312.159.088.338.055.435-.08l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 5.25V4.5z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Donation Added!</h3>
            <p className="text-slate-600">Would you like to send a thank you message to <span className="font-semibold text-slate-800">{lastDonation?.name}</span>?</p>
          </div>
          <div className="space-y-3">
            <button onClick={handleSendWhatsApp} className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md hover:shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/></svg>
              Send via WhatsApp
            </button>
            <button onClick={() => setShowWhatsAppPopup(false)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-3 px-4 rounded-xl transition-colors">
              Close
            </button>
          </div>
        </div>
      </div>
    )}

    <form onSubmit={handleSubmit} className="bg-white p-3 md:p-8 rounded-2xl shadow-lg border border-slate-100 space-y-6 md:space-y-8">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{existingData ? 'Edit Donation' : 'New Donation'}</h2>
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* SECTION 1: Donor Information */}
      <div className="bg-slate-50/50 p-3 md:p-5 rounded-xl border border-slate-100">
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
            <div className="relative">
              <label className={labelClass}>Place</label>
              <input 
                type="text" 
                className={inputClass} 
                value={formData.donorInfo.place} 
                onChange={(e) => handleChange('donorInfo', 'place', e.target.value)} 
                onFocus={() => {
                  if (formData.donorInfo.place) {
                    const filtered = availablePlaces.filter(place => 
                      place.toLowerCase().startsWith(formData.donorInfo.place.toLowerCase())
                    );
                    setFilteredPlaces(filtered);
                    setShowPlaceSuggestions(true);
                  }
                }}
                onBlur={() => setTimeout(() => setShowPlaceSuggestions(false), 200)}
                placeholder="City/Location" 
                autoComplete="off"
              />
              {showPlaceSuggestions && filteredPlaces.length > 0 && (
                <ul className="absolute z-10 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto mt-1 left-0">
                  {filteredPlaces.map((place, index) => (
                    <li key={index} className="px-4 py-2 hover:bg-indigo-50 cursor-pointer text-sm text-slate-700" onClick={() => handlePlaceSelect(place)}>
                      {place}
                    </li>
                  ))}
                </ul>
              )}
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
      <div className="bg-slate-50/50 p-3 md:p-5 rounded-xl border border-slate-100">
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
      <div className="bg-slate-50/50 p-3 md:p-5 rounded-xl border border-slate-100">
        <h3 className={sectionHeaderClass}>
          <span className={numberBadgeClass}>3</span> Payment Details
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
      <div className="bg-slate-50/50 p-3 md:p-5 rounded-xl border border-slate-100">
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
      <div className="bg-slate-50/50 p-3 md:p-5 rounded-xl border border-slate-100">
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
    </>
  );
};

export default DonationForm;
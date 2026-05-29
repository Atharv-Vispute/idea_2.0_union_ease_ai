// src/components/features/auth/CreateAccount.jsx
import React, { useState } from 'react';
import { UserPlus, CheckCircle2 } from 'lucide-react';
import BaseModal from '../../common/BaseModal';
import InputField from '../../common/InputField';
import Button from '../../common/Button';
import { ACCOUNT_RULES } from '../../../config/constants';
import { validatePhone, validateAadhar } from '../../../utils/validators';

export default function CreateAccount({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    aadhar: '',
    accountType: 'savings'
  });
  
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle, loading, success

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear the specific error when the user starts typing again
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    
    // Run Validations from our utils folder!
    const newErrors = {};
    if (!validatePhone(formData.phone)) newErrors.phone = "Must be exactly 10 digits.";
    if (!validateAadhar(formData.aadhar)) newErrors.aadhar = "Invalid Aadhar format.";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setStatus('loading');
    
    try {
      // Simulate API call for the hackathon demo
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStatus('success');
      setTimeout(() => onClose(), 3000);
    } catch (error) {
      setErrors({ submit: "Failed to create account. Please try again." });
      setStatus('idle');
    }
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title="Open New Account">
      {status === 'success' ? (
        <div className="text-center py-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Account Created!</h3>
          <p className="text-gray-500">Your account number has been sent via SMS.</p>
        </div>
      ) : (
        <form onSubmit={handleCreate} className="space-y-4">
          
          <div className="bg-blue-50 p-4 rounded-xl flex items-start gap-3 border border-blue-100 mb-4">
            <UserPlus className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800 font-medium">
              Join UnionEase today. Zero paperwork, instant activation.
            </p>
          </div>

          <InputField 
            label="Full Legal Name" 
            name="fullName"
            placeholder="As per Aadhar"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <InputField 
            label="Phone Number" 
            name="phone"
            type="tel"
            maxLength={10}
            placeholder="10-digit mobile number"
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
            required
          />

          <InputField 
            label="Aadhar Number" 
            name="aadhar"
            type="text"
            placeholder="12-digit Aadhar"
            value={formData.aadhar}
            onChange={handleChange}
            error={errors.aadhar}
            required
          />

          <div className="flex flex-col w-full mb-6">
            <label className="text-sm font-bold text-gray-700 mb-1.5">Account Type</label>
            <select 
              name="accountType"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all font-medium"
              value={formData.accountType}
              onChange={handleChange}
            >
              {/* Dynamically generating options from constants.js! */}
              {Object.entries(ACCOUNT_RULES).map(([key, rule]) => (
                <option key={key} value={key}>
                  {rule.label} (Min Bal: ₹{rule.min_balance})
                </option>
              ))}
            </select>
          </div>

          {errors.submit && <p className="text-sm font-bold text-red-500 text-center">{errors.submit}</p>}

          <Button type="submit" isLoading={status === 'loading'}>
            Complete KYC & Open Account
          </Button>
        </form>
      )}
    </BaseModal>
  );
}
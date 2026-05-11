import React, { useState } from 'react'

const ACCOUNT_RULES = {
  savings: { min_balance: 500, label: 'Savings' },
  current: { min_balance: 5000, label: 'Current' },
  salary: { min_balance: 0, label: 'Salary' },
  nri: { min_balance: 1000, label: 'NRI' },
  joint: { min_balance: 500, label: 'Joint' }
}

export default function CreateAccount() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', aadhar_number: '', account_type: 'savings',
    joint_holder_name: '', joint_holder_aadhar: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  const onChange = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const validate = () => {
    if (!form.name.trim()) return 'Please enter full name'
    if (!/^[0-9]{10}$/.test(form.phone)) return 'Enter a valid 10-digit phone number'
    if (!form.aadhar_number || form.aadhar_number.length < 6) return 'Enter a valid Aadhar/ID number'
    const rule = ACCOUNT_RULES[form.account_type]
    if (!rule) return 'Invalid account type'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    const err = validate()
    if (err) { setMessage({ type: 'error', text: err }); return }

    if (form.account_type === 'joint' && (!form.joint_holder_name.trim() || !form.joint_holder_aadhar.trim())) {
      setMessage({ type: 'error', text: 'Joint account requires joint holder details' })
      return
    }

    setLoading(true)
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        aadhar_number: form.aadhar_number.trim(),
        account_type: form.account_type,
        joint_holder_name: form.joint_holder_name.trim() || null,
        joint_holder_aadhar: form.joint_holder_aadhar.trim() || null
      }

      const res = await fetch(`${API_BASE}/api/customer/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const text = await res.text().catch(() => '')
      let data = {}
      try { data = text ? JSON.parse(text) : {} } catch(e) { data = { message: text } }

      if (!res.ok) {
        setMessage({ type: 'error', text: data.message || 'Account creation failed' })
        setLoading(false)
        return
      }

      setMessage({ type: 'success', text: `Account created: ${data.account_number}. Min balance ₹${data.minimum_balance}` })
      setForm({ name: '', phone: '', email: '', aadhar_number: '', account_type: 'savings', joint_holder_name: '', joint_holder_aadhar: '' })
    } catch (err) {
      console.error('Create account error', err)
      setMessage({ type: 'error', text: 'Server error during account creation' })
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Open New Account</h2>
        {message && (
          <div className={`p-3 mb-4 rounded ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{message.text}</div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">Full Name</label>
            <input value={form.name} onChange={e => onChange('name', e.target.value)} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Phone</label>
            <input value={form.phone} onChange={e => onChange('phone', e.target.value.replace(/\D/g,'').slice(0,10))} className="w-full border rounded px-3 py-2" placeholder="10-digit mobile" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Email (optional)</label>
            <input value={form.email} onChange={e => onChange('email', e.target.value)} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Aadhar / ID Number</label>
            <input value={form.aadhar_number} onChange={e => onChange('aadhar_number', e.target.value)} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Account Type</label>
            <select value={form.account_type} onChange={e => onChange('account_type', e.target.value)} className="w-full border rounded px-3 py-2">
              {Object.keys(ACCOUNT_RULES).map(k => <option key={k} value={k}>{ACCOUNT_RULES[k].label} (Min ₹{ACCOUNT_RULES[k].min_balance})</option>)}
            </select>
          </div>

          {form.account_type === 'joint' && (
            <>
              <div>
                <label className="block text-sm font-bold mb-1">Joint Holder Name</label>
                <input value={form.joint_holder_name} onChange={e => onChange('joint_holder_name', e.target.value)} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Joint Holder Aadhar / ID</label>
                <input value={form.joint_holder_aadhar} onChange={e => onChange('joint_holder_aadhar', e.target.value)} className="w-full border rounded px-3 py-2" />
              </div>
            </>
          )}

          <div className="flex gap-3 mt-3">
            <button disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded font-bold">{loading ? 'Creating...' : 'Create Account'}</button>
            <button type="button" onClick={() => setForm({ name: '', phone: '', email: '', aadhar_number: '', account_type: 'savings', joint_holder_name: '', joint_holder_aadhar: '' })} className="flex-1 bg-gray-100 border rounded">Reset</button>
          </div>
        </form>
      </div>
    </div>
  )
}

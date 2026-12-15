import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Mail,
  Key,
  UserPlus,
  LogIn,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import SmartImage from './SmartImage';

function normalizeCustomerView(rawView) {
  if (rawView === 'register' || rawView === 'forgot_password' || rawView === 'login') {
    return rawView;
  }
  return 'login';
}

export default function AuthModal({
  isOpen,
  onClose,
  initialView = 'register',
  customers = [],
  onRegisterCustomer,
  onLoginCustomer,
  onSetPassword
}) {
  const [view, setView] = useState(() => normalizeCustomerView(initialView));
  const [regForm, setRegForm] = useState({
    email: '',
    companyName: '',
    address: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560085',
    gstNumber: '',
    contactPerson: '',
    contactNumber: ''
  });
  const [regErr, setRegErr] = useState('');
  const [newCustomer, setNewCustomer] = useState(null);
  const [setPwdLink, setSetPwdLink] = useState('');
  const [pwdForm, setPwdForm] = useState({ password: '', confirmPassword: '' });
  const [pwdDone, setPwdDone] = useState(false);

  const [forgotForm, setForgotForm] = useState({ companyName: '', gstNumber: '' });
  const [forgotResult, setForgotResult] = useState(null);
  const [forgotErr, setForgotErr] = useState('');

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [loginErr, setLoginErr] = useState('');

  useEffect(() => {
    if (isOpen) {
      setView(normalizeCustomerView(initialView));
      setRegErr('');
      setLoginErr('');
      setForgotErr('');
    }
  }, [initialView, isOpen]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined' || typeof window === 'undefined') return undefined;
    const prevOverflow = document.body.style?.overflow || '';
    if (document.body.style) document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (document.body.style) document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRegister = (e) => {
    e.preventDefault();
    setRegErr('');
    if (!regForm.email || !regForm.companyName || !regForm.address || !regForm.contactPerson || !regForm.contactNumber) {
      setRegErr('Please fill all mandatory fields marked with *');
      return;
    }
    if (regForm.gstNumber && regForm.gstNumber.trim()) {
      const gstUpper = regForm.gstNumber.trim().toUpperCase();
      const dup = customers.find((c) => c.gstNo && c.gstNo.toUpperCase() === gstUpper);
      if (dup) {
        setRegErr(`GST Number ${gstUpper} is already registered under ${dup.companyName}. Duplicate GST numbers are not allowed.`);
        return;
      }
    }
    if (customers.find((c) => c.email.toLowerCase() === regForm.email.trim().toLowerCase())) {
      setRegErr(`An account with email ${regForm.email} already exists. Please log in.`);
      return;
    }

    const nextNum = customers.length + 1;
    const customerId = `SKPL-CUST ${String(nextNum).padStart(4, '0')}`;
    const created = {
      id: customerId,
      code: customerId,
      email: regForm.email.trim(),
      companyName: regForm.companyName.trim(),
      address: regForm.address.trim(),
      city: regForm.city.trim(),
      state: regForm.state.trim(),
      pincode: regForm.pincode.trim(),
      gstNo: regForm.gstNumber.trim().toUpperCase(),
      contactPerson: regForm.contactPerson.trim(),
      contactNumber: regForm.contactNumber.trim(),
      hasPassword: false,
      createdAt: new Date().toISOString()
    };

    onRegisterCustomer(created);
    setNewCustomer(created);
    setSetPwdLink(
      `https://siddhikabel.com/auth/set-password?token=${customerId.replace(/\s+/g, '-')}&email=${encodeURIComponent(
        created.email
      )}`
    );
    setView('password_set_step');
  };

  const handleSetPassword = (e) => {
    e.preventDefault();
    if (!pwdForm.password || pwdForm.password.length < 6) {
      alert('Password must be at least 6 characters long.');
      return;
    }
    if (pwdForm.password !== pwdForm.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    if (newCustomer) onSetPassword(newCustomer.id, pwdForm.password);
    setPwdDone(true);
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setForgotErr('');
    setForgotResult(null);
    const match = customers.find(
      (c) =>
        c.companyName.toLowerCase().trim() === forgotForm.companyName.toLowerCase().trim() &&
        c.gstNo &&
        c.gstNo.toUpperCase().trim() === forgotForm.gstNumber.toUpperCase().trim()
    );
    if (!match) {
      setForgotErr(
        'No matching registered company found with that exact Company Name and GST Number. Please verify your details or contact Siddhi Kabel desk.'
      );
      return;
    }
    setForgotResult({
      customer: match,
      resetLink: `https://siddhikabel.com/auth/reset-password?token=RESET-${match.id.replace(/\s+/g, '-')}`
    });
  };

  const handleCustomerLogin = (e) => {
    e.preventDefault();
    setLoginErr('');
    const idLower = loginForm.identifier.trim().toLowerCase();
    const match = customers.find(
      (c) => c.email.toLowerCase() === idLower || c.id.toLowerCase() === idLower || c.companyName.toLowerCase() === idLower
    );
    if (!match) {
      setLoginErr('No customer found with that Email or Customer ID. Please register first.');
      return;
    }
    onLoginCustomer(match);
    onClose();
  };

  const TABS = [
    { id: 'register', label: 'Customer Registration', icon: UserPlus },
    { id: 'login', label: 'Customer Login', icon: LogIn },
    { id: 'forgot_password', label: 'Forgot Password', icon: KeyRound }
  ];

  const inputCls =
    'w-full px-3 sm:px-3.5 py-2 bg-white border border-[#cbd5e1] hover:border-[#94a3b8] rounded-lg text-[13.5px] sm:text-[12.5px] text-[#0f172a] placeholder-[#94a3b8] focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/12 focus:outline-none transition-all';

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Customer B2B Portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-2.5 sm:p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white border border-[#e2e8f0] rounded-2xl shadow-[0_24px_64px_-12px_rgba(15,23,42,0.18)] max-w-2xl w-full max-h-[calc(100dvh-1.25rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden"
      >
        <div className="h-[3px] w-full spectrum-ribbon shrink-0" />

        {/* Light Pastel Header (Pinned so Logo & Close Never Clip) */}
        <div className="shrink-0 bg-gradient-to-r from-[#f3f8ff] via-[#ffffff] to-[#fff4f0] border-b border-[#e5eaf2] px-3.5 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="bg-white border border-[#e2e8f0] rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 shadow-2xs shrink-0">
              <SmartImage
                src="/assets/siddhi_logo.png"
                alt="Siddhi Kabel Corporation Pvt Ltd"
                className="h-5 sm:h-7 w-auto object-contain block"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h3 className="text-[13.5px] sm:text-[15px] font-bold text-[#0f172a] leading-tight">
                  Customer B2B Portal
                </h3>
                <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-[#effdf4] border border-[#bbf7d0] text-[#15803d] text-[9.5px] sm:text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span>GST Verified</span>
                </span>
              </div>
              <p className="text-[10.5px] sm:text-[11px] text-[#64748b] line-clamp-2 sm:truncate mt-0.5">
                Register your company, sign in to manage quotations, or reset your password
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer authentication modal"
            className="p-1.5 rounded-full bg-white border border-[#e2e8f0] text-[#64748b] hover:text-[#d9232d] hover:border-[#f5c2c7] transition-colors cursor-pointer shadow-2xs shrink-0 self-start sm:self-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Light Pill Tab Bar (Pinned): Strictly Customer Registration | Customer Login | Forgot Password */}
        {view !== 'password_set_step' && (
          <div className="shrink-0 px-3.5 sm:px-5 pt-2.5 sm:pt-3 pb-1 bg-white">
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-xl bg-[#f1f5f9] border border-[#e2e8f0]">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setView(tab.id);
                      setRegErr('');
                      setLoginErr('');
                      setForgotErr('');
                    }}
                    className={`py-1.5 sm:py-2 px-1 sm:px-3 rounded-lg text-[10.5px] sm:text-xs leading-tight font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#d9232d] shadow-xs border border-[#f5c2c7]/80'
                        : 'text-[#475569] hover:text-[#0f172a] hover:bg-white/60 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="sm:whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 bg-gradient-to-b from-white via-white to-[#f8fafc]/70">
          {view === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3 sm:space-y-3.5">
              <div className="bg-gradient-to-r from-[#fff8f1] to-[#fffdf7] border border-[#fde1c4] rounded-xl p-2.5 sm:p-3 text-[11.5px] sm:text-xs text-[#9a3412] flex items-start gap-2">
                <UserPlus className="w-4 h-4 text-[#ea580c] shrink-0 mt-0.5" />
                <span>
                  Register your company to generate official quotation numbers, save BOM revisions, and track verified B2B enquiries.
                </span>
              </div>

              {regErr && (
                <div className="bg-[#fff1f2] border border-[#fecdd3] text-[#be123c] text-xs p-3 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{regErr}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs">
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aaviza Electronics Pvt Ltd"
                    value={regForm.companyName}
                    onChange={(e) => setRegForm({ ...regForm, companyName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. procurement@company.com"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-[#334155] block mb-1">Company Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. No 24, Erangattu Thottam, Industrial Estate"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bengaluru"
                    value={regForm.city}
                    onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">State *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karnataka"
                    value={regForm.state}
                    onChange={(e) => setRegForm({ ...regForm, state: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Pin Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 560085"
                    value={regForm.pincode}
                    onChange={(e) => setRegForm({ ...regForm, pincode: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">
                    GST Number <span className="text-[#94a3b8] font-normal">(Optional · Unique)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 29AAAAA0000A1Z5"
                    value={regForm.gstNumber}
                    onChange={(e) => setRegForm({ ...regForm, gstNumber: e.target.value })}
                    className={`${inputCls} uppercase font-mono`}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Contact Person *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mariappan M."
                    value={regForm.contactPerson}
                    onChange={(e) => setRegForm({ ...regForm, contactPerson: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Contact Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9886058511"
                    value={regForm.contactNumber}
                    onChange={(e) => setRegForm({ ...regForm, contactNumber: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="btn-shine w-full py-2.5 bg-gradient-to-r from-[#d9232d] to-[#b91c24] text-white font-bold rounded-xl text-xs sm:text-[13px] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Complete Registration &amp; Generate Customer ID</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {view === 'password_set_step' && newCustomer && (
            <div className="space-y-4">
              <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-4 text-[#166534] space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#16a34a]" />
                  <h4 className="text-sm font-bold">Registration Successful! Customer Record Created.</h4>
                </div>
                <p className="text-xs">
                  Your official Siddhi Kabel Customer ID has been assigned:
                  <strong className="text-[#15803d] text-sm ml-1.5 font-mono bg-white px-2.5 py-0.5 rounded-md border border-[#86efac]">
                    {newCustomer.id}
                  </strong>
                </p>
              </div>

              <div className="border border-[#cfe0f7] bg-[#eff6ff] rounded-xl p-4 space-y-2 text-xs text-[#1e40af]">
                <div className="flex items-center gap-2 font-bold">
                  <Mail className="w-4 h-4 text-[#2563eb]" />
                  <span>Account Activation Dispatched to: {newCustomer.email}</span>
                </div>
                <p className="text-[11px] text-[#1d4ed8]">
                  Subject: Welcome to Siddhi Kabel Corporation Pvt Ltd - Set Your Password
                </p>
                <div className="p-2.5 bg-white rounded-lg border border-[#bfdbfe] font-mono text-[11px] text-[#0f172a] break-all">
                  Password Set Link:{' '}
                  <a href="#set-password" onClick={(e) => e.preventDefault()} className="text-[#d9232d] underline font-bold">
                    {setPwdLink}
                  </a>
                </div>
              </div>

              <form onSubmit={handleSetPassword} className="space-y-3 pt-1">
                <h4 className="text-xs font-bold text-[#0f172a]">Set Your Secure Account Password:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-semibold text-[#334155] block mb-1">New Password (min 6 chars)</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={pwdForm.password}
                      onChange={(e) => setPwdForm({ ...pwdForm, password: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#334155] block mb-1">Confirm Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={pwdForm.confirmPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-shine w-full py-2.5 bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Set Password &amp; Activate Customer Account</span>
                </button>
              </form>

              {pwdDone && (
                <div className="p-3 bg-[#dcfce7] border border-[#86efac] text-[#166534] text-xs font-bold rounded-xl text-center">
                  Password Set Successfully! Logging you in...
                </div>
              )}
            </div>
          )}

          {view === 'forgot_password' && (
            <div className="space-y-4">
              <div className="bg-[#f0f7ff] border border-[#cfe0f7] rounded-xl p-3.5 text-xs text-[#1e3a8a] flex items-start gap-2.5">
                <KeyRound className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                <span>
                  To reset your password, enter your registered <strong>Company Name</strong> and{' '}
                  <strong>GST Number</strong>. A verified reset link will be generated for your registered email.
                </span>
              </div>

              {forgotErr && (
                <div className="bg-[#fff1f2] border border-[#fecdd3] text-[#be123c] text-xs p-3 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{forgotErr}</span>
                </div>
              )}

              <form onSubmit={handleForgotSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Registered Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aaviza Electronics Pvt. Ltd"
                    value={forgotForm.companyName}
                    onChange={(e) => setForgotForm({ ...forgotForm, companyName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="font-bold text-[#334155] block mb-1">GST Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 33AABCA1234D1Z8"
                    value={forgotForm.gstNumber}
                    onChange={(e) => setForgotForm({ ...forgotForm, gstNumber: e.target.value })}
                    className={`${inputCls} uppercase font-mono`}
                  />
                </div>
                <button
                  type="submit"
                  className="btn-shine w-full py-2.5 bg-gradient-to-r from-[#086ac9] to-[#0252a3] text-white font-bold rounded-xl text-xs sm:text-[13px] shadow-sm transition-all cursor-pointer"
                >
                  Verify Company &amp; Send Password Reset Link
                </button>
              </form>

              {forgotResult && (
                <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-4 text-xs space-y-2 text-[#166534] animate-fadeIn">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                    <span>
                      Company Verified: {forgotResult.customer.companyName} ({forgotResult.customer.id})
                    </span>
                  </div>
                  <p className="text-[11px] text-[#15803d]">
                    A password reset link has been dispatched to {forgotResult.customer.email}.
                  </p>
                  <div className="p-2.5 bg-white rounded-lg border border-[#bbf7d0] font-mono text-[10.5px] break-all">
                    Reset URL: <span className="text-[#d9232d] font-bold">{forgotResult.resetLink}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {view === 'login' && (
            <form onSubmit={handleCustomerLogin} className="space-y-4">
              <div className="bg-[#f0f7ff] border border-[#cfe0f7] rounded-xl p-3.5 text-xs text-[#1e3a8a] flex items-start gap-2.5">
                <LogIn className="w-4 h-4 text-[#086ac9] shrink-0 mt-0.5" />
                <span>
                  Sign in with your registered <strong>Email Address</strong>, <strong>Company Name</strong>, or{' '}
                  <strong>Customer ID (e.g. SKPL-CUST 0001)</strong>.
                </span>
              </div>

              {loginErr && (
                <div className="bg-[#fff1f2] border border-[#fecdd3] text-[#be123c] text-xs p-3 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginErr}</span>
                </div>
              )}

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-[#334155] block mb-1">Email or Customer ID</label>
                  <input
                    type="text"
                    required
                    placeholder="mariappan@aaviza.com or SKPL-CUST 0001"
                    value={loginForm.identifier}
                    onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-[#334155]">Password</label>
                    <button
                      type="button"
                      onClick={() => setView('forgot_password')}
                      className="text-[11px] font-semibold text-[#086ac9] hover:text-[#d9232d] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-shine w-full py-2.5 bg-gradient-to-r from-[#d9232d] to-[#b91c24] text-white font-bold rounded-xl text-xs sm:text-[13px] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Log In to Customer Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-1">
                <span className="text-xs text-[#64748b]">New to Siddhi Kabel? </span>
                <button
                  type="button"
                  onClick={() => setView('register')}
                  className="text-xs font-bold text-[#086ac9] hover:text-[#d9232d] hover:underline cursor-pointer"
                >
                  Create a B2B Customer Account
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

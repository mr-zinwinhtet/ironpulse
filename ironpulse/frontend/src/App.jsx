import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { LayoutDashboard, Users, CreditCard, Settings, LogOut, Lock, Plus, Activity, MapPin, Languages, Eye, EyeOff, Copy, CheckCircle, AlertCircle, X, ShoppingCart, Trash2, Clock, Receipt, Phone, Mail, Pencil, KeyRound, ScanLine } from 'lucide-react';

const PAYMENT_METHODS = ['Cash', 'KPay', 'Wave Pay', 'CB Pay', 'AYA Pay'];

const PaymentMethodSelect = ({ value, onChange }) => (
  <div>
    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Payment Method</label>
    <div className="flex flex-wrap gap-2">
      {PAYMENT_METHODS.map(m => (
        <button key={m} type="button" onClick={() => onChange(m)}
          className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${value === m ? 'bg-primary text-white' : 'bg-dark text-gray-500 border border-gray-800 hover:border-gray-600'}`}>
          {m}
        </button>
      ))}
    </div>
  </div>
);
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import API from './api';

// --- Localization ---
import en from './locales/en.json';
import my from './locales/my.json';

const locales = { en, my };

// --- Components ---
const Toast = ({ message, type, onClose }) => (
  <div className={`fixed bottom-8 right-8 z-[999] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border border-gray-800 animate-in slide-in-from-right duration-300 ${type === 'success' ? 'bg-surface border-green-500/20' : 'bg-surface border-primary/20'}`}>
    {type === 'success' ? <CheckCircle className="text-green-500" size={20} /> : <AlertCircle className="text-primary" size={20} />}
    <span className="text-sm font-bold text-gray-200">{message}</span>
    <button onClick={onClose} className="ml-4 text-gray-600 hover:text-white"><X size={16} /></button>
  </div>
);

const Modal = ({ title, isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-dark/80 backdrop-blur-sm p-4">
      <div className="bg-surface w-full max-w-md rounded-2xl border border-gray-800 shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-black text-white italic uppercase tracking-tighter">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const LicenseKey = ({ licenseKey, onNotify }) => {
  const [show, setShow] = useState(false);
  const copyToClipboard = () => {
    navigator.clipboard.writeText(licenseKey);
    onNotify("Key copied to clipboard!", "success");
  };

  return (
    <div className="flex items-center gap-2 bg-dark/50 px-2 py-1 rounded border border-gray-800">
      <code className="text-primary font-bold text-xs font-mono">
        {show ? licenseKey : '••••••••••••••••'}
      </code>
      <button onClick={() => setShow(!show)} className="text-gray-500 hover:text-white transition-colors">
        {show ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
      <button onClick={copyToClipboard} className="text-gray-500 hover:text-white transition-colors">
        <Copy size={14} />
      </button>
    </div>
  );
};

const ProgressBar = ({ active }) => (
  <div className={`fixed top-0 left-0 right-0 h-1 z-[999] transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`}>
    <div className="h-full bg-primary animate-progress shadow-[0_0_15px_#FF4B11]"></div>
  </div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick, count }) => (
  <div 
    onClick={onClick}
    className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-colors ${active ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-surface text-gray-400'}`}
  >
    <div className="flex items-center gap-3">
      <Icon size={20} />
      <span className="font-bold text-sm tracking-tight">{label}</span>
    </div>
    {count > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black">{count}</span>}
  </div>
);

const Card = ({ title, children, action }) => (
  <div className="bg-surface rounded-xl border border-gray-800 overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
      <h3 className="font-bold text-gray-200">{title}</h3>
      {action}
    </div>
    <div className="p-6">{children}</div>
  </div>
);

// --- Pages ---
const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loginError, setLoginError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');

    // Animate progress bar for UX
    let interval = setInterval(() => {
      setProgress(prev => (prev < 90 ? prev + 10 : prev));
    }, 100);

    try {
      await login(username, password);
      setProgress(100);
    }
    catch (err) {
      setLoginError('Incorrect username or password.');
      setLoading(false);
      setProgress(0);
    }
    clearInterval(interval);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark">
      <form onSubmit={handleSubmit} className="bg-surface p-10 rounded-3xl shadow-2xl w-[450px] border border-gray-800 relative overflow-hidden text-center">
        {loading && (
          <div className="absolute top-0 left-0 h-1 bg-primary transition-all duration-300" style={{ width: `${progress}%` }}></div>
        )}
        <div className="mb-10">
          <div className="w-full px-4 mb-6">
            <img 
              src="/logo-large.png" 
              alt="IronPulse" 
              className="w-full h-auto object-contain drop-shadow-[0_0_25px_rgba(255,75,17,0.2)]" 
            />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">IRON<span className="text-primary">PULSE</span></h1>
          <p className="text-gray-500 text-[10px] uppercase tracking-[0.4em] mt-2 font-black font-sans opacity-80">Gym Management System</p>
        </div>
        <div className="space-y-4 px-2">
          <input 
            type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
            className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none text-white transition-colors"
          />
          <input 
            type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none text-white transition-colors"
          />
          <button
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary disabled:opacity-50 py-3 rounded-lg font-black tracking-widest text-white transition-all transform active:scale-95 shadow-lg shadow-primary/20"
          >
            {loading ? 'AUTHENTICATING...' : 'LOGIN'}
          </button>
          {loginError && (
            <p className="text-red-500 text-xs font-bold text-center mt-2">{loginError}</p>
          )}
        </div>
      </form>
    </div>
  );
};

const ActivationPage = () => {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const { activate, logout } = useAuth();

  const handleActivate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await activate(key); } 
    catch (err) { 
      notify("Invalid key", "error"); 
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark relative overflow-hidden">
      <ProgressBar active={loading} />
      <div className="bg-surface p-10 rounded-2xl shadow-2xl w-[400px] border border-orange-900/20">
        <div className="flex justify-center mb-6 text-primary drop-shadow-[0_0_15px_rgba(255,75,17,0.4)]"><Lock size={64} /></div>
        <h2 className="text-2xl font-black mb-2 text-center text-white italic tracking-tighter uppercase">Activation Required</h2>
        <p className="text-gray-500 text-xs text-center mb-8 font-medium px-4">Your gym access is currently locked. Enter your license key to unlock the pulse.</p>
        <form onSubmit={handleActivate} className="space-y-4">
          <input 
            type="text" placeholder="IRON-XXXX-XXXX" value={key} onChange={e => setKey(e.target.value)}
            className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none text-center font-mono text-lg text-primary tracking-widest"
          />
          <button 
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary disabled:opacity-50 py-3 rounded-lg font-black tracking-widest text-white transition-colors shadow-lg shadow-primary/20 uppercase"
          >
            {loading ? 'UNLOCKING...' : 'UNLOCK NOW'}
          </button>
          <button type="button" onClick={logout} className="w-full text-gray-600 text-xs hover:text-white transition-colors font-bold uppercase tracking-widest">Logout</button>
        </form>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user, gym, logout } = useAuth();
  const [view, setView] = useState(user?.role === 'cashier' ? 'members' : 'dashboard');
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');
  const [globalLoading, setGlobalLoading] = useState(false);
  
  // Toast & Modal State
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({ open: false, title: '', content: null });

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };
  const [stats, setStats] = useState({ total_revenue: 0, total_expenses: 0, net_profit: 0 });
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [adminData, setAdminData] = useState({ gyms: [], licenses: [] });
  const [monthlyFee, setMonthlyFee] = useState(50);
  const [expiredCount, setExpiredCount] = useState(0);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());

  // Staff State
  const [staffList, setStaffList] = useState([]);
  const [newStaff, setNewStaff] = useState({ username: '', password: '' });

  // Retail State
  const [retailItems, setRetailItems] = useState([]);
  const [newRetailItem, setNewRetailItem] = useState({ name: '', price: 0 });

  // Gym Profile State
  const [gymProfile, setGymProfile] = useState({ phone: '', email: '', address: '' });

  // Error Logs State (admin only)
  const [errorLogs, setErrorLogs] = useState([]);

  // Retail Sales History
  const [retailSales, setRetailSales] = useState([]);

  // Member search & duration
  const [memberSearch, setMemberSearch] = useState('');
  const [expirationSearch, setExpirationSearch] = useState('');
  const [memberDuration, setMemberDuration] = useState(1);

  // Transaction history
  const [transactions, setTransactions] = useState([]);
  const [txnFrom, setTxnFrom] = useState('');
  const [txnTo, setTxnTo] = useState(new Date().toISOString().split('T')[0]);

  const [checkins, setCheckins] = useState([]);
  const [todayCheckinCount, setTodayCheckinCount] = useState(0);
  const [checkinHistoryDate, setCheckinHistoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkinHistory, setCheckinHistory] = useState([]);
  const [checkinSearch, setCheckinSearch] = useState('');
  const [checkinSubview, setCheckinSubview] = useState('kiosk');
  const [checkinResult, setCheckinResult] = useState(null); // { status, name, expires_at }
  const checkinInputRef = React.useRef(null);
  const memberIdInputRef = React.useRef(null);

  // Form States
  const [newMember, setNewMember] = useState({
    id: '', name: '', paid: 0, gender: 'Male', payment_method: 'Cash',
    membership_started_at: new Date().toISOString().split('T')[0],
    membership_expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
    discount_type: 'none', discount_value: 0, discount_reason: ''
  });
  const [newExpense, setNewExpense] = useState({ category_id: '', amount: 0, description: '', date: new Date().toISOString().split('T')[0] });
  const [newCategory, setNewCategory] = useState('');
  const [newGym, setNewGym] = useState({ name: '', address: '', monthly_fee: 50000, username: '', password: '' });
  const [passUpdate, setPassUpdate] = useState({ new_password: '', confirm: '' });
  const [filterCategory, setFilterCategory] = useState('all');

  const t = (key) => locales[lang][key] || key;

  const toggleLang = () => {
    const next = lang === 'en' ? 'my' : 'en';
    setLang(next);
    localStorage.setItem('lang', next);
  };

  const fetchData = async (isSilent = false) => {
    if (!gym?.is_active) return;
    if (!isSilent) setGlobalLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const [sRes, mRes, eRes, cRes, fRes, rRes, salesRes, txnRes, ciRes] = await Promise.all([
        API.get('/analytics/summary', { params: { month: filterMonth, year: filterYear } }).catch(() => ({ data: null })),
        API.get('/members/'),
        API.get('/expenses/'),
        API.get('/categories/'),
        API.get('/settings/default_monthly_fee').catch(() => ({ data: { value: '50' } })),
        API.get('/retail/items'),
        API.get('/retail/sales'),
        API.get('/transactions', { params: { from_date: txnFrom || undefined, to_date: txnTo || undefined } }),
        API.get('/checkins', { params: { date: today } })
      ]);
      if (sRes.data) setStats(sRes.data);
      setMembers(mRes.data);
      setExpenses(eRes.data);
      setCategories(cRes.data);
      setMonthlyFee(fRes.data.value);
      setRetailItems(rRes.data);
      setRetailSales(salesRes.data);
      setTransactions(txnRes.data);
      setCheckins(ciRes.data);
      setTodayCheckinCount(ciRes.data.length);
      
      // Populate gym profile fields from gym status
      const gymRes = await API.get('/gym/status');
      setGymProfile({
        phone: gymRes.data.phone || '',
        email: gymRes.data.email || '',
        address: gymRes.data.address || ''
      });
      
      if (user?.role === 'owner') {
        const staffRes = await API.get('/owner/staff');
        setStaffList(staffRes.data);
      }
      
      const expired = mRes.data.filter(m => new Date(m.membership_expires_at) < new Date()).length;
      setExpiredCount(expired);
    } catch (err) { console.error(err); }
    if (!isSilent) setGlobalLoading(false);
  };

  const fetchAdminData = async (isSilent = false) => {
    if (!isSilent) setGlobalLoading(true);
    try {
      const [gymsRes, licensesRes, logsRes] = await Promise.all([
        API.get('/admin/gyms'),
        API.get('/admin/licenses'),
        API.get('/admin/error-logs')
      ]);
      setAdminData({ gyms: gymsRes.data, licenses: licensesRes.data });
      setErrorLogs(logsRes.data);
    } catch (err) { console.error(err); }
    if (!isSilent) setGlobalLoading(false);
  };

  // License expiry warning — once per session
  useEffect(() => {
    if (!gym?.expires_at) return;
    if (sessionStorage.getItem('licenseWarnShown')) return;
    const daysLeft = Math.ceil((new Date(gym.expires_at) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeft > 0 && daysLeft <= 7) {
      sessionStorage.setItem('licenseWarnShown', '1');
      setModal({
        open: true,
        title: 'License Expiring Soon',
        content: (
          <div className="space-y-4 text-center">
            <div className="text-5xl">⚠️</div>
            <p className="text-white font-bold">Your license expires in <span className="text-primary">{daysLeft} day{daysLeft !== 1 ? 's' : ''}</span>.</p>
            <p className="text-gray-400 text-sm">Contact your administrator to extend your license before it runs out.</p>
            <p className="text-gray-600 text-xs font-mono">Expires: {gym.expires_at}</p>
            <button onClick={() => setModal({ open: false, title: '', content: null })}
              className="w-full bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase mt-2">
              GOT IT
            </button>
          </div>
        )
      });
    }
  }, [gym]);

  useEffect(() => {
    // Initial fetch
    if (view === 'admin') fetchAdminData();
    else fetchData();

    // Setup Heartbeat (30 seconds)
    const interval = setInterval(() => {
      if (view === 'admin') fetchAdminData(true);
      else fetchData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [view, filterMonth, filterYear, gym?.is_active]);

  // Focus trap: while on Check-In view, any mousedown anywhere re-routes focus back to the scan input
  useEffect(() => {
    if (view !== 'checkin') return;
    const handler = (e) => {
      e.preventDefault();
      checkinInputRef.current?.focus();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [view]);

  // Auto-focus the Member ID input whenever the Members view is opened
  useEffect(() => {
    if (view !== 'members') return;
    const t = setTimeout(() => memberIdInputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [view]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      await API.post('/members/', { ...newMember, default_fee: parseFloat(monthlyFee) });
      setNewMember({
        id: '', name: '', paid: 0, gender: 'Male', payment_method: 'Cash',
        membership_started_at: new Date().toISOString().split('T')[0],
        membership_expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
        discount_type: 'none', discount_value: 0, discount_reason: ''
      });
      fetchData();
    } catch (err) { notify("Failed to add member"); setGlobalLoading(false); }
  };

  const handleRenew = (member) => {
    let pm = 'Cash';
    setModal({
      open: true,
      title: `Quick Renew: ${member.name}`,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Renew for <span className="text-white font-bold">MMK {parseFloat(monthlyFee).toLocaleString()}</span> starting today for 30 days.</p>
          <PaymentMethodSelect value={pm} onChange={v => { pm = v; }} />
          <div className="flex gap-3 mt-2">
            <button onClick={() => setModal({ open: false, title: '', content: null })}
              className="flex-1 bg-dark border border-gray-700 hover:border-gray-500 py-2 rounded-lg font-black text-xs tracking-widest uppercase text-gray-400">
              CANCEL
            </button>
            <button
              onClick={async () => {
                setModal({ open: false, title: '', content: null });
                setGlobalLoading(true);
                try {
                  await API.post(`/members/${member.id}/renew`, { amount: parseFloat(monthlyFee), payment_method: pm });
                  notify("Membership renewed!", "success");
                  fetchData();
                } catch (err) { notify("Renewal failed", "error"); setGlobalLoading(false); }
              }}
              className="flex-1 bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase">
              CONFIRM
            </button>
          </div>
        </div>
      )
    });
  };

  const handleCustomRenew = (member) => {
    let customData = {
      membership_started_at: new Date().toISOString().split('T')[0],
      membership_expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      paid: monthlyFee
    };

    setModal({
      open: true,
      title: `Custom Renew: ${member.name}`,
      content: (
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Payment (MMK)</label>
            <input 
              type="number" defaultValue={monthlyFee}
              onChange={(e) => customData.paid = parseFloat(e.target.value)}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Starts At</label>
              <input 
                type="date" defaultValue={customData.membership_started_at}
                onChange={(e) => customData.membership_started_at = e.target.value}
                className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xs outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Expires At</label>
              <input 
                type="date" defaultValue={customData.membership_expires_at}
                onChange={(e) => customData.membership_expires_at = e.target.value}
                className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xs outline-none focus:border-primary"
              />
            </div>
          </div>
          <button 
            onClick={async () => {
              setGlobalLoading(true);
              setModal({ open: false, title: '', content: null });
              try {
                await API.patch(`/members/${member.id}`, {
                  paid: customData.paid,
                  membership_started_at: customData.membership_started_at,
                  membership_expires_at: customData.membership_expires_at
                });
                fetchData();
                notify("Membership Updated!", "success");
              } catch (err) { notify("Update failed", "error"); }
              setGlobalLoading(false);
            }}
            className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest uppercase mt-4"
          >
            UPDATE MEMBERSHIP
          </button>
        </div>
      )
    });
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      await API.post('/expenses/', newExpense);
      setNewExpense({ ...newExpense, amount: 0, description: '' });
      fetchData();
    } catch (err) { notify("Failed to add expense"); setGlobalLoading(false); }
  };

  const handleEditExpense = (expense) => {
    let updateData = { ...expense };
    setModal({
      open: true,
      title: `Edit Transaction`,
      content: (
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Category</label>
            <select 
              defaultValue={expense.category_id}
              onChange={(e) => updateData.category_id = e.target.value}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
            >
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Amount (MMK)</label>
            <input 
              type="number" defaultValue={expense.amount}
              onChange={(e) => updateData.amount = parseFloat(e.target.value)}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Description</label>
            <input 
              type="text" defaultValue={expense.description}
              onChange={(e) => updateData.description = e.target.value}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Date</label>
            <input 
              type="date" defaultValue={expense.date}
              onChange={(e) => updateData.date = e.target.value}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xs outline-none focus:border-primary"
            />
          </div>
          <button 
            onClick={async () => {
              setGlobalLoading(true);
              setModal({ open: false, title: '', content: null });
              try {
                await API.patch(`/expenses/${expense.id}`, {
                  category_id: updateData.category_id,
                  amount: updateData.amount,
                  description: updateData.description,
                  date: updateData.date
                });
                fetchData();
                notify("Transaction Updated!", "success");
              } catch (err) { notify("Update failed", "error"); }
              setGlobalLoading(false);
            }}
            className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest uppercase mt-4"
          >
            SAVE CHANGES
          </button>
        </div>
      )
    });
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      await API.post('/categories/', { name: newCategory });
      setNewCategory('');
      fetchData();
    } catch (err) { notify("Failed to add category"); setGlobalLoading(false); }
  };

  const handleUpdateFee = async () => {
    try {
      await API.post('/settings/', { key: 'default_monthly_fee', value: String(monthlyFee) });
      notify("Monthly fee updated!");
    } catch (err) { notify("Failed to update fee"); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passUpdate.new_password !== passUpdate.confirm) return notify("Passwords do not match");
    setGlobalLoading(true);
    try {
      await API.post('/me/change-password', { new_password: passUpdate.new_password });
      notify("Password changed successfully!");
      setPassUpdate({ new_password: '', confirm: '' });
    } catch (err) { notify("Failed to change password"); }
    setGlobalLoading(false);
  };

  const handleAdminResetPassword = async (userId) => {
    let newPass = '';
    setModal({
      open: true,
      title: 'Reset Password',
      content: (
        <div className="space-y-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Enter new password for owner</p>
          <input
            type="password"
            autoFocus
            onChange={(e) => newPass = e.target.value}
            className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
          />
          <button 
            onClick={async () => {
              if (!newPass) return notify("Password cannot be empty", "error");
              setGlobalLoading(true);
              setModal({ open: false, title: '', content: null });
              try {
                await API.post(`/admin/users/${userId}/reset-password`, { new_password: newPass });
                notify("Password reset successfully!", "success");
              } catch (err) { notify("Reset failed", "error"); }
              setGlobalLoading(false);
            }}
            className="w-full bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase mt-4"
          >
            CONFIRM RESET
          </button>
        </div>
      )
    });
  };

  const generateAdminKey = async (name) => {
    setGlobalLoading(true);
    try {
      await API.post('/admin/licenses/generate', { gym_name: name, days: 30 });
      fetchAdminData();
    } catch (err) { setGlobalLoading(false); }
  };

  const handleEditGymExpiry = (gymInfo) => {
    let newDate = gymInfo.expires_at || new Date().toISOString().split('T')[0];
    setModal({
      open: true,
      title: `Extend License: ${gymInfo.name}`,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Select new expiration date</p>
          <input 
            type="date" 
            defaultValue={newDate}
            onChange={(e) => newDate = e.target.value}
            className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
          />
          <button 
            onClick={async () => {
              setGlobalLoading(true);
              setModal({ open: false, title: '', content: null });
              try {
                await API.patch(`/admin/gyms/${gymInfo.gym_id}/expiry`, { expires_at: newDate });
                notify("License Extended!", "success");
                fetchAdminData();
              } catch (err) { notify("Extension failed", "error"); }
              setGlobalLoading(false);
            }}
            className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest uppercase mt-4 shadow-lg shadow-primary/20"
          >
            UPDATE EXPIRY
          </button>
        </div>
      )
    });
  };

  const handleDeleteMember = (member) => {
    setModal({
      open: true,
      title: `Delete Member`,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Permanently delete <span className="text-white font-bold">{member.name}</span>? This cannot be undone.</p>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => setModal({ open: false, title: '', content: null })}
              className="flex-1 bg-dark border border-gray-700 hover:border-gray-500 py-2 rounded-lg font-black text-xs tracking-widest uppercase text-gray-400"
            >
              CANCEL
            </button>
            <button
              onClick={async () => {
                setModal({ open: false, title: '', content: null });
                setGlobalLoading(true);
                try {
                  await API.delete(`/members/${member.id}`);
                  notify("Member deleted", "success");
                  fetchData();
                } catch (err) { notify("Delete failed", "error"); setGlobalLoading(false); }
              }}
              className="flex-1 bg-red-600 hover:bg-red-700 py-2 rounded-lg font-black text-xs tracking-widest uppercase"
            >
              DELETE
            </button>
          </div>
        </div>
      )
    });
  };

  const handleDeleteCategory = async (categoryId) => {
    setGlobalLoading(true);
    try {
      await API.delete(`/categories/${categoryId}`);
      notify("Category deleted", "success");
      fetchData();
    } catch (err) { notify("Delete failed", "error"); setGlobalLoading(false); }
  };

  const handleDeleteRetailSale = async (saleId) => {
    setGlobalLoading(true);
    try {
      await API.delete(`/retail/sales/${saleId}`);
      notify("Sale removed", "success");
      fetchData();
    } catch (err) { notify("Delete failed", "error"); setGlobalLoading(false); }
  };

  const handleRecordRetailSale = (item) => {
    let qty = 1;
    let pm = 'Cash';
    setModal({
      open: true,
      title: `Sell: ${item.name}`,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Unit price: <span className="text-primary font-bold">MMK {item.price.toLocaleString()}</span></p>
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Quantity</label>
            <input type="number" defaultValue={1} min={1} max={99}
              onChange={(e) => { qty = parseInt(e.target.value) || 1; }}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xl font-black focus:border-primary outline-none text-center"
            />
          </div>
          <PaymentMethodSelect value={pm} onChange={v => { pm = v; }} />
          <button
            onClick={async () => {
              setModal({ open: false, title: '', content: null });
              setGlobalLoading(true);
              try {
                for (let i = 0; i < qty; i++) {
                  await API.post(`/retail/sales/${item.id}`, { payment_method: pm });
                }
                notify(`Sold ${qty}x ${item.name}!`, "success");
                fetchData();
              } catch (err) { notify("Sale failed", "error"); setGlobalLoading(false); }
            }}
            className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest uppercase"
          >
            CONFIRM SALE
          </button>
        </div>
      )
    });
  };

  const handleAddRetailItem = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      await API.post('/retail/items', newRetailItem);
      setNewRetailItem({ name: '', price: 0 });
      notify("Item added!", "success");
      fetchData();
    } catch (err) { notify("Failed to add item", "error"); setGlobalLoading(false); }
  };

  const handleDeleteRetailItem = async (itemId) => {
    if (!confirm("Delete this item?")) return;
    setGlobalLoading(true);
    try {
      await API.delete(`/retail/items/${itemId}`);
      notify("Item deleted", "success");
      fetchData();
    } catch (err) { notify(err?.response?.data?.detail || "Delete failed", "error"); setGlobalLoading(false); }
  };

  const handleEditRetailItemPrice = (item) => {
    let newPrice = item.price;
    setModal({
      open: true,
      title: `Edit Price: ${item.name}`,
      content: (
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">New Price (MMK)</label>
            <input
              type="number" defaultValue={item.price}
              onChange={e => { newPrice = parseFloat(e.target.value); }}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setModal({ open: false, title: '', content: null })}
              className="flex-1 bg-dark border border-gray-700 hover:border-gray-500 py-2 rounded-lg font-black text-xs tracking-widest uppercase text-gray-400">
              CANCEL
            </button>
            <button
              onClick={async () => {
                setModal({ open: false, title: '', content: null });
                setGlobalLoading(true);
                try {
                  await API.patch(`/retail/items/${item.id}`, { price: newPrice });
                  notify("Price updated!", "success");
                  fetchData();
                } catch (err) { notify("Update failed", "error"); setGlobalLoading(false); }
              }}
              className="flex-1 bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase">
              SAVE
            </button>
          </div>
        </div>
      )
    });
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      const gRes = await API.post('/admin/gyms', { 
        name: newGym.name, 
        address: newGym.address, 
        monthly_fee: newGym.monthly_fee 
      });
      await API.post('/admin/users', { username: newGym.username, password: newGym.password, gym_id: gRes.data.id });
      notify("Client created!");
      setNewGym({ name: '', address: '', monthly_fee: 50000, username: '', password: '' });
      fetchAdminData();
    } catch (err) { notify("Failed to create client"); setGlobalLoading(false); }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      await API.post('/owner/staff', newStaff);
      setNewStaff({ username: '', password: '' });
      notify("Staff account created!", "success");
      fetchData();
    } catch (err) { notify("Failed to create staff", "error"); setGlobalLoading(false); }
  };

  const handleDeleteStaff = async (staffId) => {
    if (!confirm("Delete this staff account?")) return;
    setGlobalLoading(true);
    try {
      await API.delete(`/owner/staff/${staffId}`);
      notify("Staff deleted", "success");
      fetchData();
    } catch (err) { notify("Delete failed", "error"); setGlobalLoading(false); }
  };

  const handleResetCashierPassword = (cashier) => {
    let newPass = '';
    setModal({
      open: true,
      title: `Reset Password: ${cashier.username}`,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-gray-500">Enter a new password for <span className="text-white font-bold">{cashier.username}</span>.</p>
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">New Password</label>
            <input
              type="password" placeholder="New password"
              onChange={e => { newPass = e.target.value; }}
              className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
              autoFocus
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setModal({ open: false, title: '', content: null })}
              className="flex-1 bg-dark border border-gray-700 hover:border-gray-500 py-2 rounded-lg font-black text-xs tracking-widest uppercase text-gray-400">
              CANCEL
            </button>
            <button
              onClick={async () => {
                if (!newPass) return;
                setModal({ open: false, title: '', content: null });
                setGlobalLoading(true);
                try {
                  await API.post(`/owner/staff/${cashier.id}/reset-password`, { new_password: newPass });
                  notify(`Password reset for ${cashier.username}`, "success");
                } catch (err) { notify("Reset failed", "error"); }
                setGlobalLoading(false);
              }}
              className="flex-1 bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase">
              RESET
            </button>
          </div>
        </div>
      )
    });
  };

  const handleClearUsedKeys = async () => {
    if (!confirm("Clear all used license keys from history?")) return;
    setGlobalLoading(true);
    try {
      await API.delete('/admin/licenses/used');
      notify("Used keys cleared!", "success");
      fetchAdminData();
    } catch (err) { notify("Clear failed", "error"); setGlobalLoading(false); }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setGlobalLoading(true);
    try {
      await API.patch('/gym/profile', gymProfile);
      notify("Gym profile saved!", "success");
    } catch (err) { notify("Failed to save profile", "error"); }
    setGlobalLoading(false);
  };

  const handleClearErrorLogs = async () => {
    if (!confirm("Clear all error logs?")) return;
    setGlobalLoading(true);
    try {
      await API.delete('/admin/error-logs');
      notify("Error logs cleared!", "success");
      fetchAdminData();
    } catch (err) { notify("Clear failed", "error"); setGlobalLoading(false); }
  };


  const getMonthlyChartData = () => {
    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return monthNames.map((name, i) => {
      const month = i + 1;
      const revenue = members
        .filter(m => { const d = new Date(m.membership_started_at); return d.getMonth() + 1 === month && d.getFullYear() === filterYear; })
        .reduce((sum, m) => sum + m.paid, 0)
        + retailSales
        .filter(s => { const d = new Date(s.date); return d.getMonth() + 1 === month && d.getFullYear() === filterYear; })
        .reduce((sum, s) => sum + s.amount, 0);
      const expense = expenses
        .filter(e => { const d = new Date(e.date); return d.getMonth() + 1 === month && d.getFullYear() === filterYear; })
        .reduce((sum, e) => sum + e.amount, 0);
      return { name, revenue, expense };
    });
  };

  const getPieData = () => {
    const grouped = expenses.reduce((acc, curr) => {
      const expDate = new Date(curr.date);
      if (expDate.getMonth() + 1 !== filterMonth || expDate.getFullYear() !== filterYear) return acc;
      
      const cat = categories.find(c => c.id === curr.category_id)?.name || 'Misc';
      acc[cat] = (acc[cat] || 0) + curr.amount;
      return acc;
    }, {});

    const colors = [
      '#3b82f6', // Blue
      '#10b981', // Emerald
      '#8b5cf6', // Violet
      '#ec4899', // Pink
      '#f59e0b', // Amber (Yellowish)
      '#06b6d4', // Cyan
      '#f43f5e', // Rose
      '#84cc16', // Lime
      '#6366f1', // Indigo
      '#14b8a6'  // Teal
    ];
    return Object.keys(grouped).map((name, i) => ({
      name,
      value: grouped[name],
      color: colors[i % colors.length]
    }));
  };

  const pieData = getPieData();

  // --- Check-in handlers ---
  const fetchCheckinHistory = async (dateStr) => {
    try {
      const res = await API.get('/checkins', { params: { date: dateStr } });
      setCheckinHistory(res.data);
    } catch {}
  };

  const handleCheckin = async (memberId) => {
    if (!memberId.trim()) return;
    try {
      const res = await API.post('/checkins', { member_id: memberId.trim() });
      const r = res.data;
      setCheckinResult(r);
      setTodayCheckinCount(c => c + 1);
      if (checkinSubview === 'history' && checkinHistoryDate === new Date().toISOString().split('T')[0]) {
        setCheckinHistory(h => [r, ...h]);
      }
    } catch (err) {
      const detail = err?.response?.data?.detail || 'Member not found';
      setCheckinResult({ status_at_checkin: 'not_found', member_name: detail });
    }
    setTimeout(() => {
      setCheckinResult(null);
      if (checkinInputRef.current) checkinInputRef.current.focus();
    }, 3000);
  };

  return (
    <div className="flex h-screen bg-dark">
      <ProgressBar active={globalLoading} />
      <Modal 
        title={modal.title} 
        isOpen={modal.open} 
        onClose={() => setModal({ open: false, title: '', content: null })}
      >
        {modal.content}
      </Modal>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <div className="w-64 bg-surface border-r border-gray-800 flex flex-col overflow-y-auto">
        <div className="p-8 pb-4 flex flex-col items-center text-center">
          <div className="w-full px-2 mb-6">
            <img 
              src="/logo-sidebar.png" 
              alt="Icon" 
              className="w-full h-auto object-contain drop-shadow-[0_0_15px_rgba(255,75,17,0.15)]" 
            />
          </div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black text-white italic tracking-tighter uppercase leading-none font-sans">IRON<span className="text-primary">PULSE</span></h1>
          </div>
          <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-black">{gym?.name}</p>
          <p className="text-[10px] text-gray-600 mt-1 font-medium">Welcome, <span className="text-gray-400 font-bold">{user?.username}</span></p>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {user?.role !== 'cashier' && (
            <SidebarItem icon={LayoutDashboard} label={t('dashboard').toUpperCase()} active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          )}
          <SidebarItem icon={Users} label={t('members').toUpperCase()} active={view === 'members'} onClick={() => setView('members')} />
          <SidebarItem icon={Clock} label={t('expirations').toUpperCase()} count={expiredCount} active={view === 'expirations'} onClick={() => setView('expirations')} />
          <SidebarItem icon={ScanLine} label="CHECK-IN" count={todayCheckinCount} active={view === 'checkin'} onClick={() => setView('checkin')} />
          <SidebarItem icon={ShoppingCart} label="RETAIL" active={view === 'retail'} onClick={() => setView('retail')} />
          <SidebarItem icon={CreditCard} label={t('expenses').toUpperCase()} active={view === 'expenses'} onClick={() => setView('expenses')} />
          <SidebarItem icon={Receipt} label="TRANSACTIONS" active={view === 'transactions'} onClick={() => setView('transactions')} />
          <SidebarItem icon={Settings} label={t('settings').toUpperCase()} active={view === 'settings'} onClick={() => setView('settings')} />
          
          {user?.role === 'admin' && (
            <div className="pt-8">
              <div className="px-4 mb-2 text-[10px] text-gray-600 font-black tracking-[0.2em] uppercase">Control Center</div>
              <SidebarItem icon={Lock} label={t('admin_panel').toUpperCase()} active={view === 'admin'} onClick={() => setView('admin')} />
            </div>
          )}
        </nav>

        <div className="p-4 space-y-2">
          <button onClick={toggleLang} className="flex items-center gap-3 text-primary hover:text-white w-full px-4 py-2 transition-colors font-bold text-xs uppercase tracking-widest border border-primary/20 rounded-lg">
            <Languages size={16} />
            <span>{lang === 'en' ? 'မြန်မာဘာသာ' : 'English'}</span>
          </button>
          <button onClick={logout} className="flex items-center gap-3 text-gray-500 hover:text-white w-full px-4 py-2 transition-colors font-bold text-xs uppercase tracking-widest">
            <LogOut size={16} />
            <span>{t('sign_out')}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-10 bg-dark">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-8">
            <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">
              {t(view)}<span className="text-primary text-5xl">.</span>
            </h2>
            
            {view === 'dashboard' && (
              <div className="flex items-center gap-2 bg-surface/50 border border-gray-800 p-1 rounded-xl">
                <select 
                  value={filterMonth} 
                  onChange={(e) => setFilterMonth(parseInt(e.target.value))}
                  className="bg-transparent text-[10px] font-black uppercase text-gray-400 px-3 py-1.5 outline-none hover:text-white cursor-pointer"
                >
                  {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m, i) => (
                    <option key={m} value={i + 1} className="bg-surface text-white">{m}</option>
                  ))}
                </select>
                <div className="w-px h-4 bg-gray-800"></div>
                <select 
                  value={filterYear} 
                  onChange={(e) => setFilterYear(parseInt(e.target.value))}
                  className="bg-transparent text-[10px] font-black uppercase text-gray-400 px-3 py-1.5 outline-none hover:text-white cursor-pointer"
                >
                  {[2024, 2025, 2026, 2027].map(y => (
                    <option key={y} value={y} className="bg-surface text-white">{y}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-surface border border-gray-800 px-4 py-2 rounded-lg">
              <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest block">{t('status')}</span>
              <span className="text-xs font-bold text-green-500 flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> {t('active')}
              </span>
            </div>
          </div>
        </div>

        {view === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: t('total_revenue'), value: stats.total_revenue, color: 'text-primary' },
                { label: t('total_expenses'), value: stats.total_expenses, color: 'text-white' },
                { label: t('net_profit'), value: stats.net_profit, color: 'text-green-500' }
              ].map((kpi, idx) => (
                <div key={idx} className="bg-surface p-6 rounded-2xl border border-gray-800 shadow-xl">
                  <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1 block">{kpi.label}</span>
                  <span className={`text-3xl font-black ${kpi.color}`}>MMK {kpi.value.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-surface p-8 rounded-2xl border border-gray-800 shadow-xl h-[400px]">
                <h3 className="text-lg font-bold mb-8 text-gray-400 uppercase tracking-widest">Monthly Income vs Outcome — {filterYear}</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getMonthlyChartData()} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#6b7280" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#0E1117'}} contentStyle={{backgroundColor: '#1A1C24', border: '1px solid #374151', borderRadius: '8px'}} formatter={(v) => `MMK ${v.toLocaleString()}`} />
                    <Bar dataKey="revenue" name="Revenue" fill="#FF4B11" radius={[4, 4, 0, 0]} barSize={10} />
                    <Bar dataKey="expense" name="Expense" fill="#374151" radius={[4, 4, 0, 0]} barSize={10} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-surface p-8 rounded-2xl border border-gray-800 shadow-xl h-[400px]">
                <h3 className="text-lg font-bold mb-8 text-gray-400 uppercase tracking-widest">Expense Distribution</h3>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        innerRadius={80}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{backgroundColor: '#1A1C24', border: '1px solid #374151', borderRadius: '8px'}} 
                        formatter={(value) => `MMK ${value.toLocaleString()}`}
                      />
                      <Legend 
                        verticalAlign="middle" 
                        align="right" 
                        layout="vertical"
                        wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', paddingLeft: '20px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-600 font-bold uppercase tracking-widest text-xs italic">
                    No data for this period
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'expirations' && (
          <div className="animate-in slide-in-from-bottom duration-500">
            <Card title="MEMBERSHIP STATUS OVERVIEW">
              <div className="mb-4">
                <input
                  type="text" placeholder="Search by name or ID..."
                  value={expirationSearch} onChange={e => setExpirationSearch(e.target.value)}
                  className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800">
                      <th className="py-4 font-black">Member</th>
                      <th className="py-4 font-black">{t('starts_at')}</th>
                      <th className="py-4 font-black">{t('expires_at')}</th>
                      <th className="py-4 font-black">{t('status')}</th>
                      <th className="py-4 font-black text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {[...members].filter(m => expirationSearch === '' || m.name.toLowerCase().includes(expirationSearch.toLowerCase()) || m.id.toLowerCase().includes(expirationSearch.toLowerCase())).sort((a, b) => {
                      const getScore = (m) => {
                        const isExpired = new Date(m.membership_expires_at) < new Date();
                        const isExpiringSoon = !isExpired && new Date(m.membership_expires_at) < new Date(Date.now() + 5*24*60*60*1000);
                        if (isExpiringSoon) return 1; // Top
                        if (!isExpired) return 2;     // Middle
                        return 3;                     // Bottom
                      };
                      
                      const scoreA = getScore(a);
                      const scoreB = getScore(b);
                      
                      if (scoreA !== scoreB) return scoreA - scoreB;
                      // secondary sort by date
                      return new Date(a.membership_expires_at) - new Date(b.membership_expires_at);
                    }).map(m => {
                      const isExpired = new Date(m.membership_expires_at) < new Date();
                      const isExpiringSoon = !isExpired && new Date(m.membership_expires_at) < new Date(Date.now() + 5*24*60*60*1000);
                      
                      return (
                        <tr key={m.id} className="text-sm group hover:bg-white/5 transition-colors">
                          <td className="py-4 font-bold text-gray-200">
                            {m.name} <span className="text-[10px] font-mono text-gray-600 block">{m.id}</span>
                          </td>
                          <td className="py-4 text-gray-500 font-mono text-xs">{m.membership_started_at}</td>
                          <td className="py-4 text-gray-300 font-mono text-xs">{m.membership_expires_at}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded text-[10px] font-black tracking-widest ${
                              isExpired ? 'bg-red-500/20 text-red-500' : 
                              isExpiringSoon ? 'bg-orange-500/20 text-orange-500' : 
                              'bg-green-500/20 text-green-500'
                            }`}>
                              {isExpired ? t('expired').toUpperCase() : isExpiringSoon ? t('expiring_soon').toUpperCase() : t('active').toUpperCase()}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => handleCustomRenew(m)}
                                className="bg-dark border border-gray-800 hover:border-primary/50 text-gray-400 hover:text-white text-[10px] font-black px-3 py-1.5 rounded-lg tracking-widest transition-all"
                              >
                                CUSTOM
                              </button>
                              <button
                                onClick={() => handleRenew(m)}
                                className="bg-primary hover:bg-secondary text-white text-[10px] font-black px-3 py-1.5 rounded-lg tracking-widest transition-all shadow-lg shadow-primary/20"
                              >
                                {t('quick_renew').toUpperCase()}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {view === 'retail' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-xl font-black text-white italic tracking-tighter uppercase">Quick Sell Grid</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {retailItems.length > 0 ? retailItems.map(item => (
                  <button 
                    key={item.id}
                    onClick={() => handleRecordRetailSale(item)}
                    className="bg-surface p-6 rounded-2xl border border-gray-800 hover:border-primary group transition-all text-center flex flex-col items-center gap-2 shadow-lg"
                  >
                    <div className="bg-dark p-3 rounded-full text-gray-600 group-hover:text-primary transition-colors">
                      <ShoppingCart size={24} />
                    </div>
                    <span className="font-bold text-gray-200 group-hover:text-white truncate w-full">{item.name}</span>
                    <span className="text-xs font-black text-primary">MMK {item.price.toLocaleString()}</span>
                  </button>
                )) : (
                  <div className="col-span-full h-64 flex items-center justify-center border-2 border-dashed border-gray-800 rounded-3xl text-gray-600 font-bold uppercase tracking-widest text-xs italic">
                    No items defined. Add them in the manager.
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-8">
              <Card title="RETAIL MANAGER">
                <form onSubmit={handleAddRetailItem} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Item Name</label>
                    <input
                      type="text" value={newRetailItem.name}
                      onChange={e => setNewRetailItem({...newRetailItem, name: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
                      placeholder="e.g. Purified Water"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">
                      Price (MMK){user?.role === 'cashier' && <span className="text-gray-600 ml-2 normal-case tracking-normal font-medium">— set by you, owner can edit later</span>}
                    </label>
                    <input
                      type="number" value={newRetailItem.price}
                      onChange={e => setNewRetailItem({...newRetailItem, price: parseFloat(e.target.value)})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
                    />
                  </div>
                  <button className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest uppercase shadow-lg shadow-primary/20 transition-all active:scale-95">Add to Inventory</button>
                </form>
              </Card>

              <Card title="TODAY'S SALES">
                {(() => {
                  const today = new Date().toISOString().split('T')[0];
                  const todaySales = retailSales.filter(s => s.date === today);
                  const todayTotal = todaySales.reduce((sum, s) => sum + s.amount, 0);
                  if (todaySales.length === 0) return <p className="text-xs text-gray-600 font-bold uppercase">No sales today.</p>;
                  return (
                    <div className="space-y-2">
                      {todaySales.slice().reverse().map(s => (
                        <div key={s.id} className="flex justify-between items-center text-xs group/sale">
                          <div>
                            <span className="text-gray-300 font-bold">{s.item_name}</span>
                            <span className="text-gray-600 text-[9px] ml-2">{s.payment_method || 'Cash'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-primary font-black">MMK {s.amount.toLocaleString()}</span>
                            {user?.role !== 'cashier' && (
                              <button onClick={() => handleDeleteRetailSale(s.id)} className="text-gray-700 hover:text-red-500 opacity-0 group-hover/sale:opacity-100 transition-all">
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-between items-center text-xs border-t border-gray-800 pt-2 mt-2">
                        <span className="text-gray-500 font-black uppercase tracking-widest">Total</span>
                        <span className="text-white font-black">MMK {todayTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })()}
              </Card>

              <Card title="CURRENT ITEMS">
                <div className="space-y-3">
                  {retailItems.map(item => (
                    <div key={item.id} className="flex justify-between items-center bg-dark/40 p-3 rounded-xl border border-gray-800/50 group">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-200">{item.name}</span>
                        <span className="text-[10px] font-black text-primary uppercase">MMK {item.price.toLocaleString()}</span>
                        {item.created_by && user?.role !== 'cashier' && item.created_by !== user?.id && (
                          <span className="text-[9px] text-gray-600 mt-0.5">by cashier</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {user?.role !== 'cashier' && (
                          <button onClick={() => handleEditRetailItemPrice(item)} className="text-gray-600 hover:text-primary transition-colors p-2">
                            <Pencil size={14} />
                          </button>
                        )}
                        {(user?.role !== 'cashier' || item.created_by === user?.id) && (
                          <button onClick={() => handleDeleteRetailItem(item.id)} className="text-gray-600 hover:text-red-500 transition-colors p-2">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}

        {view === 'members' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <Card title={t('register_player').toUpperCase()}>
                <form onSubmit={handleAddMember} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">{t('player_id')}</label>
                    <div className="flex gap-2">
                      <input
                        ref={memberIdInputRef}
                        type="text" value={newMember.id} onChange={e => setNewMember({...newMember, id: e.target.value})}
                        className="flex-1 bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none font-mono"
                        placeholder="ID-000000"
                      />
                      <button 
                        type="button" onClick={() => setNewMember({...newMember, id: `GEN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`})}
                        className="bg-gray-800 p-2 rounded-lg text-gray-400 hover:text-white"
                      >
                        <Activity size={20} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Gender</label>
                    <div className="flex gap-2">
                      {['Male', 'Female', 'LGBT'].map(g => (
                        <button 
                          key={g} type="button" onClick={() => setNewMember({...newMember, gender: g})}
                          className={`flex-1 py-2 rounded-lg text-[10px] font-black transition-all ${newMember.gender === g ? 'bg-primary text-white' : 'bg-dark text-gray-500 border border-gray-800'}`}
                        >
                          {g.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">{t('full_name')}</label>
                    <input 
                      type="text" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  {/* Discount */}
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Discount</label>
                    <div className="flex gap-1 mb-2">
                      {[['none','None'], ['percent','%'], ['fixed','MMK']].map(([val, label]) => (
                        <button key={val} type="button"
                          onClick={() => {
                            const base = parseFloat(monthlyFee) || 0;
                            const dv = newMember.discount_value || 0;
                            let paid = base;
                            if (val === 'percent') paid = Math.round(Math.max(0, base * (1 - dv / 100)));
                            else if (val === 'fixed') paid = Math.max(0, base - dv);
                            setNewMember({ ...newMember, discount_type: val, paid });
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-[10px] font-black transition-all ${newMember.discount_type === val ? 'bg-primary text-white' : 'bg-dark text-gray-500 border border-gray-800'}`}>
                          {label}
                        </button>
                      ))}
                    </div>
                    {newMember.discount_type !== 'none' && (
                      <div className="space-y-2">
                        <input
                          type="number" min="0"
                          value={newMember.discount_value}
                          onChange={e => {
                            const dv = parseFloat(e.target.value) || 0;
                            const base = parseFloat(monthlyFee) || 0;
                            const paid = newMember.discount_type === 'percent'
                              ? Math.round(Math.max(0, base * (1 - dv / 100)))
                              : Math.max(0, base - dv);
                            setNewMember({ ...newMember, discount_value: dv, paid });
                          }}
                          placeholder={newMember.discount_type === 'percent' ? 'e.g. 10' : 'e.g. 20000'}
                          className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                        />
                        <input
                          type="text"
                          value={newMember.discount_reason}
                          onChange={e => setNewMember({ ...newMember, discount_reason: e.target.value })}
                          placeholder="Reason (optional) — e.g. Student discount"
                          className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">{t('initial_payment')}</label>
                    <input
                      type="number" value={newMember.paid} onChange={e => setNewMember({...newMember, paid: parseFloat(e.target.value)})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  <PaymentMethodSelect value={newMember.payment_method} onChange={v => setNewMember({...newMember, payment_method: v})} />
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Duration</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 6, 12].map(d => (
                        <button
                          key={d} type="button"
                          onClick={() => {
                            setMemberDuration(d);
                            const start = new Date(newMember.membership_started_at);
                            start.setMonth(start.getMonth() + d);
                            setNewMember({ ...newMember, membership_expires_at: start.toISOString().split('T')[0] });
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-[10px] font-black transition-all ${memberDuration === d ? 'bg-primary text-white' : 'bg-dark text-gray-500 border border-gray-800'}`}
                        >
                          {d}M
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">{t('starts_at')}</label>
                    <input
                      type="date" value={newMember.membership_started_at}
                      onChange={e => {
                        const start = new Date(e.target.value);
                        start.setMonth(start.getMonth() + memberDuration);
                        setNewMember({ ...newMember, membership_started_at: e.target.value, membership_expires_at: start.toISOString().split('T')[0] });
                      }}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">{t('expires_at')} (auto-calculated)</label>
                    <input
                      type="date" value={newMember.membership_expires_at}
                      onChange={e => setNewMember({ ...newMember, membership_expires_at: e.target.value })}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-xs"
                    />
                  </div>
                  <button className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest mt-4 uppercase">{t('add_player')}</button>
                </form>
              </Card>
            </div>
            <div className="lg:col-span-2">
              <Card title={t('active_members').toUpperCase()}>
                <div className="mb-4">
                  <input
                    type="text" placeholder="Search by name or ID..."
                    value={memberSearch} onChange={e => setMemberSearch(e.target.value)}
                    className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800">
                        <th className="py-4 font-black">ID</th>
                        <th className="py-4 font-black">{t('full_name')}</th>
                        <th className="py-4 font-black">Paid</th>
                        <th className="py-4 font-black">Remaining</th>
                        <th className="py-4 font-black">Expires</th>
                        <th className="py-4 font-black"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/50">
                      {members
                        .filter(m => memberSearch === '' || m.name.toLowerCase().includes(memberSearch.toLowerCase()) || m.id.toLowerCase().includes(memberSearch.toLowerCase()))
                        .map(m => (
                        <tr key={m.id} className="text-sm group hover:bg-white/5 transition-colors">
                          <td className="py-4 font-mono text-primary text-xs">{m.id}</td>
                          <td className="py-4 font-bold text-gray-200">
                            {m.name}
                            {m.discount_value > 0 && (
                              <span
                                title={m.discount_reason || undefined}
                                className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-black tracking-widest bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 cursor-default"
                              >
                                {m.discount_type === 'percent' ? `-${m.discount_value}%` : `-${Number(m.discount_value).toLocaleString()}K`}
                                {m.discount_reason ? ` · ${m.discount_reason}` : ''}
                              </span>
                            )}
                          </td>
                          <td className="py-4 text-white">MMK {m.paid.toLocaleString()}</td>
                          <td className={`py-4 font-bold ${m.remaining > 0 ? 'text-red-500' : 'text-green-500'}`}>
                            MMK {m.remaining.toLocaleString()}
                          </td>
                          <td className="py-4 font-mono text-xs">
                            {(() => {
                              const exp = new Date(m.membership_expires_at);
                              const isExpired = exp < new Date();
                              const isSoon = !isExpired && exp < new Date(Date.now() + 5*24*60*60*1000);
                              return (
                                <span className={isExpired ? 'text-red-400' : isSoon ? 'text-orange-400' : 'text-gray-400'}>
                                  {m.membership_expires_at}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="py-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                            {user?.role !== 'cashier' && (
                              <button onClick={() => handleDeleteMember(m)} className="text-gray-600 hover:text-red-500 transition-colors p-1">
                                <Trash2 size={15} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}

        {view === 'expenses' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-8">
              <Card title={t('log_expense').toUpperCase()}>
                <form onSubmit={handleAddExpense} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Category</label>
                    <select 
                      value={newExpense.category_id} onChange={e => setNewExpense({...newExpense, category_id: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Amount</label>
                    <input 
                      type="number" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value)})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block">Description</label>
                    <input 
                      type="text" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  <button className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-xs tracking-widest mt-4 uppercase">Log Transaction</button>
                </form>
              </Card>

              <Card title={t('manage_categories').toUpperCase()}>
                <form onSubmit={handleAddCategory} className="flex gap-2">
                  <input 
                    type="text" value={newCategory} onChange={e => setNewCategory(e.target.value)}
                    placeholder="New Category..."
                    className="flex-1 bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none text-sm"
                  />
                  <button className="bg-gray-800 p-2 rounded-lg text-primary hover:bg-gray-700"><Plus size={20} /></button>
                </form>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map(c => (
                    <span key={c.id} className="flex items-center gap-1.5 bg-dark border border-gray-800 pl-3 pr-1.5 py-1 rounded-full text-[10px] font-black text-gray-500 uppercase tracking-tighter group">
                      {c.name}
                      <button onClick={() => handleDeleteCategory(c.id)} className="text-gray-700 hover:text-red-500 transition-colors">
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              </Card>
            </div>
            <div className="lg:col-span-2">
              <Card 
                title={t('transaction_history').toUpperCase()}
                action={
                  <div className="flex items-center gap-4">
                    <div className="text-right mr-4">
                      <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest block leading-none mb-1">Total Result</span>
                      <span className="text-sm font-black text-primary">
                        MMK {expenses
                          .filter(e => {
                            const dateMatch = new Date(e.date).getMonth() + 1 === filterMonth && new Date(e.date).getFullYear() === filterYear;
                            const catMatch = filterCategory === 'all' || e.category_id === filterCategory;
                            return dateMatch && catMatch;
                          })
                          .reduce((sum, e) => sum + e.amount, 0)
                          .toLocaleString()}
                      </span>
                    </div>
                    <select 
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="bg-dark border border-gray-800 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase text-gray-400 focus:text-white outline-none cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800">
                        <th className="py-4 font-black">Date</th>
                        <th className="py-4 font-black">Category</th>
                        <th className="py-4 font-black">Description</th>
                        <th className="py-4 font-black">Amount</th>
                        <th className="py-4 font-black text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/50">
                      {expenses
                        .filter(e => {
                          const dateMatch = new Date(e.date).getMonth() + 1 === filterMonth && new Date(e.date).getFullYear() === filterYear;
                          const catMatch = filterCategory === 'all' || e.category_id === filterCategory;
                          return dateMatch && catMatch;
                        })
                        .map(e => (
                          <tr key={e.id} className="text-sm group hover:bg-white/5 transition-colors">
                            <td className="py-4 text-gray-500 font-mono text-xs">{e.date}</td>
                            <td className="py-4 text-primary font-black uppercase text-[10px] tracking-widest">
                              {categories.find(c => c.id === e.category_id)?.name || 'Misc'}
                            </td>
                            <td className="py-4 text-gray-200">{e.description}</td>
                            <td className="py-4 text-white font-black">-MMK {e.amount.toLocaleString()}</td>
                            <td className="py-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => handleEditExpense(e)}
                                className="text-[10px] font-black text-gray-400 hover:text-white uppercase tracking-widest"
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}

        {view === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {user?.role !== 'cashier' && (
            <Card title="SYSTEM CONFIGURATION">
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">{t('default_gym_fee')}</label>
                  <div className="flex gap-4">
                    <input
                      type="number" value={monthlyFee} onChange={e => setMonthlyFee(e.target.value)}
                      className="flex-1 bg-dark border border-gray-700 rounded-lg px-4 py-3 text-white text-2xl font-black focus:border-primary outline-none"
                    />
                    <button onClick={handleUpdateFee} className="bg-primary hover:bg-secondary px-8 rounded-lg font-black text-xs tracking-widest uppercase">{t('save')}</button>
                  </div>
                </div>
              </div>
            </Card>
            )}

            <Card title="CHANGE PASSWORD">
              <form onSubmit={handleChangePassword} className="space-y-4">
                <input 
                  type="password" placeholder="New Password" value={passUpdate.new_password}
                  onChange={e => setPassUpdate({...passUpdate, new_password: e.target.value})}
                  className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                />
                <input 
                  type="password" placeholder="Confirm Password" value={passUpdate.confirm}
                  onChange={e => setPassUpdate({...passUpdate, confirm: e.target.value})}
                  className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                />
                <button className="w-full bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase">Update Password</button>
              </form>
            </Card>

            {user?.role === 'owner' && (
              <Card title="CASHIER MANAGEMENT">
                <form onSubmit={handleAddStaff} className="space-y-4 mb-6">
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" placeholder="Username" value={newStaff.username}
                      onChange={e => setNewStaff({...newStaff, username: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xs outline-none focus:border-primary"
                    />
                    <input 
                      type="password" placeholder="Password" value={newStaff.password}
                      onChange={e => setNewStaff({...newStaff, password: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xs outline-none focus:border-primary"
                    />
                  </div>
                  <button className="w-full bg-gray-800 hover:bg-gray-700 py-2 rounded-lg font-black text-[10px] tracking-widest uppercase text-primary transition-colors">+ Create Staff Account</button>
                </form>
                
                <div className="space-y-2 border-t border-gray-800 pt-4">
                  {staffList.length === 0 && (
                    <p className="text-xs text-gray-600 font-bold uppercase text-center py-2">No cashiers yet.</p>
                  )}
                  {staffList.map(s => (
                    <div key={s.id} className="flex justify-between items-center bg-dark/30 p-3 rounded-xl group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                          {s.username[0].toUpperCase()}
                        </div>
                        <div>
                          <span className="text-sm font-bold text-gray-200 block">{s.username}</span>
                          <span className="text-[10px] text-gray-600 uppercase tracking-widest">Cashier</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleResetCashierPassword(s)}
                          className="text-gray-600 hover:text-primary transition-colors p-2"
                          title="Reset password"
                        >
                          <KeyRound size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteStaff(s.id)}
                          className="text-gray-600 hover:text-red-500 transition-colors p-2"
                          title="Delete account"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {user?.role === 'owner' && (
              <Card title="GYM PROFILE">
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Phone Number</label>
                    <input
                      type="tel" placeholder="e.g. +95 9 123 456 789"
                      value={gymProfile.phone}
                      onChange={e => setGymProfile({...gymProfile, phone: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Email Address</label>
                    <input
                      type="email" placeholder="e.g. owner@mygym.com"
                      value={gymProfile.email}
                      onChange={e => setGymProfile({...gymProfile, email: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Address</label>
                    <input
                      type="text" placeholder="e.g. No.1, Gym Street, Yangon"
                      value={gymProfile.address}
                      onChange={e => setGymProfile({...gymProfile, address: e.target.value})}
                      className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-primary outline-none"
                    />
                  </div>
                  <button className="w-full bg-primary hover:bg-secondary py-2 rounded-lg font-black text-xs tracking-widest uppercase">Save Profile</button>
                </form>
              </Card>
            )}
            
            <div className="bg-orange-500/5 border border-orange-500/20 p-6 rounded-2xl col-span-full">
              <h4 className="text-orange-500 font-black text-xs uppercase tracking-[0.2em] mb-2">License Info</h4>
              <p className="text-gray-400 text-sm">Your gym access expires on <span className="text-white font-bold">{gym?.expires_at}</span></p>
            </div>
          </div>
        )}

        {view === 'transactions' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <Card
              title="TRANSACTION HISTORY"
              action={
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">From</label>
                    <input type="date" value={txnFrom} onChange={e => setTxnFrom(e.target.value)}
                      className="bg-dark border border-gray-700 rounded-lg px-3 py-1.5 text-white text-xs focus:border-primary outline-none" />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">To</label>
                    <input type="date" value={txnTo} onChange={e => setTxnTo(e.target.value)}
                      className="bg-dark border border-gray-700 rounded-lg px-3 py-1.5 text-white text-xs focus:border-primary outline-none" />
                  </div>
                  <button onClick={() => fetchData()}
                    className="bg-primary hover:bg-secondary px-4 py-1.5 rounded-lg font-black text-[10px] tracking-widest uppercase">
                    FILTER
                  </button>
                </div>
              }
            >
              {(() => {
                const total = transactions.reduce((s, t) => s + t.amount, 0);
                const memberTotal = transactions.filter(t => t.type === 'Member Fee').reduce((s, t) => s + t.amount, 0);
                const retailTotal = transactions.filter(t => t.type === 'Retail Sale').reduce((s, t) => s + t.amount, 0);
                return (
                  <>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      {[
                        { label: 'Total Income', value: total, color: 'text-primary' },
                        { label: 'Member Fees', value: memberTotal, color: 'text-blue-400' },
                        { label: 'Retail Sales', value: retailTotal, color: 'text-green-400' },
                      ].map((s, i) => (
                        <div key={i} className="bg-dark/50 p-4 rounded-xl border border-gray-800 text-center">
                          <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest block mb-1">{s.label}</span>
                          <span className={`text-lg font-black ${s.color}`}>MMK {s.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800">
                            <th className="py-3 font-black">Date & Time</th>
                            <th className="py-3 font-black">Type</th>
                            <th className="py-3 font-black">Name</th>
                            <th className="py-3 font-black">Method</th>
                            <th className="py-3 font-black">Discount</th>
                            <th className="py-3 font-black text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                          {transactions.length === 0 && (
                            <tr><td colSpan={6} className="py-8 text-center text-gray-600 text-xs font-bold uppercase tracking-widest">No transactions found</td></tr>
                          )}
                          {transactions.map(t => (
                            <tr key={t.id} className="text-sm hover:bg-white/5 transition-colors">
                              <td className="py-3 font-mono text-gray-500 text-[10px] whitespace-nowrap">
                                {t.created_at.replace('T', ' ')}
                              </td>
                              <td className="py-3">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest ${t.type === 'Member Fee' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                                  {t.type.toUpperCase()}
                                </span>
                              </td>
                              <td className="py-3 text-gray-200 font-bold">{t.name}</td>
                              <td className="py-3 text-gray-500 text-xs font-bold">{t.payment_method}</td>
                              <td className="py-3">
                                {t.discount_value > 0 ? (
                                  <span title={t.discount_reason || undefined}
                                    className="px-1.5 py-0.5 rounded text-[9px] font-black tracking-widest bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 cursor-default whitespace-nowrap">
                                    {t.discount_type === 'percent' ? `-${t.discount_value}%` : `-MMK ${Number(t.discount_value).toLocaleString()}`}
                                    {t.discount_reason ? ` · ${t.discount_reason}` : ''}
                                  </span>
                                ) : (
                                  <span className="text-gray-700 text-xs">—</span>
                                )}
                              </td>
                              <td className="py-3 text-right text-white font-black">MMK {t.amount.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </Card>
          </div>
        )}

        {view === 'checkin' && (
          <div className="space-y-4 animate-in fade-in duration-500">
            {/* Subview toggle */}
            <div className="flex gap-2">
              <button onClick={() => setCheckinSubview('kiosk')}
                className={`px-5 py-2 rounded-lg font-black text-[10px] tracking-widest uppercase transition-all ${checkinSubview === 'kiosk' ? 'bg-primary text-white' : 'bg-surface border border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                Kiosk
              </button>
              <button onClick={() => { setCheckinSubview('history'); fetchCheckinHistory(checkinHistoryDate); }}
                className={`px-5 py-2 rounded-lg font-black text-[10px] tracking-widest uppercase transition-all ${checkinSubview === 'history' ? 'bg-primary text-white' : 'bg-surface border border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                History
              </button>
            </div>

            {/* KIOSK */}
            {checkinSubview === 'kiosk' && (
              <div
                className="min-h-[70vh] bg-surface border border-gray-800 rounded-3xl flex flex-col items-center justify-center gap-8 cursor-pointer relative overflow-hidden"
                onClick={() => checkinInputRef.current?.focus()}
              >
                {/* Feedback overlay */}
                {checkinResult && (
                  <div className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl z-10 transition-all ${
                    checkinResult.status_at_checkin === 'active' ? 'bg-green-500/20 border-2 border-green-500' :
                    checkinResult.status_at_checkin === 'expiring' ? 'bg-orange-500/20 border-2 border-orange-500' :
                    'bg-red-500/20 border-2 border-red-500'
                  }`}>
                    <span className={`text-6xl font-black italic tracking-tighter mb-3 ${
                      checkinResult.status_at_checkin === 'active' ? 'text-green-400' :
                      checkinResult.status_at_checkin === 'expiring' ? 'text-orange-400' : 'text-red-400'
                    }`}>
                      {checkinResult.status_at_checkin === 'active' ? 'WELCOME' :
                       checkinResult.status_at_checkin === 'expiring' ? 'EXPIRING SOON' :
                       checkinResult.status_at_checkin === 'expired' ? 'EXPIRED' : 'NOT FOUND'}
                    </span>
                    <span className="text-2xl font-bold text-white">{checkinResult.member_name}</span>
                    {checkinResult.status_at_checkin === 'expiring' && (
                      <span className="text-orange-400 text-sm mt-2 font-bold">Expires: {checkinResult.membership_expires_at || ''}</span>
                    )}
                    {checkinResult.status_at_checkin === 'expired' && (
                      <span className="text-red-400 text-sm mt-2 font-bold">Please renew membership</span>
                    )}
                  </div>
                )}

                <ScanLine size={64} className="text-primary opacity-30" />
                <div className="text-center">
                  <p className="text-white font-black text-2xl italic tracking-tighter uppercase">{gym?.name}</p>
                  <p className="text-gray-500 text-xs uppercase tracking-widest mt-1">Scan card or enter member ID</p>
                </div>

                {/* Hidden-ish input — styled to be subtle but visible */}
                <form onSubmit={e => { e.preventDefault(); const v = checkinInputRef.current?.value || ''; checkinInputRef.current.value = ''; handleCheckin(v); }}
                  onClick={e => e.stopPropagation()}>
                  <input
                    ref={checkinInputRef}
                    type="text"
                    placeholder="Member ID"
                    autoFocus
                    className="bg-dark border-2 border-gray-700 focus:border-primary rounded-xl px-6 py-3 text-white text-center font-mono text-lg outline-none w-64 tracking-widest"
                  />
                </form>

                <div className="absolute bottom-6 text-center">
                  <span className="text-4xl font-black text-primary">{todayCheckinCount}</span>
                  <p className="text-gray-600 text-[10px] uppercase tracking-widest font-bold mt-1">check-ins today</p>
                </div>
              </div>
            )}

            {/* HISTORY */}
            {checkinSubview === 'history' && (
              <Card title="CHECK-IN HISTORY">
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <input
                    type="date" value={checkinHistoryDate}
                    onChange={e => { setCheckinHistoryDate(e.target.value); fetchCheckinHistory(e.target.value); }}
                    className="bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-xs focus:border-primary outline-none"
                  />
                  <input
                    type="text" placeholder="Search by name or ID..."
                    value={checkinSearch} onChange={e => setCheckinSearch(e.target.value)}
                    className="flex-1 bg-dark border border-gray-700 rounded-lg px-4 py-2 text-white text-sm focus:border-primary outline-none"
                  />
                </div>
                {(() => {
                  const filtered = checkinHistory.filter(c =>
                    checkinSearch === '' ||
                    c.member_name.toLowerCase().includes(checkinSearch.toLowerCase()) ||
                    c.member_id.toLowerCase().includes(checkinSearch.toLowerCase())
                  );
                  return (
                    <>
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-3">
                        {filtered.length} check-in{filtered.length !== 1 ? 's' : ''}{checkinSearch ? ' (filtered)' : ` on ${checkinHistoryDate}`}
                      </p>
                      {filtered.length === 0 ? (
                        <p className="text-xs text-gray-600 font-bold uppercase text-center py-8">No check-ins on this date.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead>
                              <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800">
                                <th className="py-3 font-black">Time</th>
                                <th className="py-3 font-black">Member ID</th>
                                <th className="py-3 font-black">Name at Entry</th>
                                <th className="py-3 font-black">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800/50">
                              {filtered.map(c => (
                                <tr key={c.id} className="text-sm hover:bg-white/5 transition-colors">
                                  <td className="py-3 font-mono text-xs text-gray-400">{c.checked_in_at.split('T')[1] || c.checked_in_at}</td>
                                  <td className="py-3 font-mono text-xs text-primary">{c.member_id}</td>
                                  <td className="py-3 font-bold text-gray-200">{c.member_name}</td>
                                  <td className="py-3">
                                    <span className={`px-2 py-1 rounded text-[10px] font-black tracking-widest ${
                                      c.status_at_checkin === 'active' ? 'bg-green-500/20 text-green-400' :
                                      c.status_at_checkin === 'expiring' ? 'bg-orange-500/20 text-orange-400' :
                                      'bg-red-500/20 text-red-400'
                                    }`}>
                                      {c.status_at_checkin.toUpperCase()}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  );
                })()}
              </Card>
            )}
          </div>
        )}

        {view === 'admin' && (
          <div className="space-y-12 animate-in slide-in-from-bottom duration-500">
            <section className="bg-surface p-8 rounded-2xl border border-gray-800 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16"></div>
              <h3 className="text-2xl font-black mb-6 text-white italic tracking-tighter uppercase">{t('gym_owner_onboarding')}</h3>
              <form onSubmit={handleCreateClient} className="grid grid-cols-1 md:grid-cols-6 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t('gym_name')}</label>
                  <input 
                    type="text" value={newGym.name} onChange={e => setNewGym({...newGym, name: e.target.value})}
                    className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2.5 outline-none focus:border-primary text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t('gym_address')}</label>
                  <input 
                    type="text" value={newGym.address} onChange={e => setNewGym({...newGym, address: e.target.value})}
                    className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2.5 outline-none focus:border-primary text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Monthly Fee</label>
                  <input 
                    type="number" value={newGym.monthly_fee} onChange={e => setNewGym({...newGym, monthly_fee: parseFloat(e.target.value)})}
                    className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2.5 outline-none focus:border-primary text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t('username')}</label>
                  <input 
                    type="text" value={newGym.username} onChange={e => setNewGym({...newGym, username: e.target.value})}
                    className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2.5 outline-none focus:border-primary text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t('password')}</label>
                  <input 
                    type="password" value={newGym.password} onChange={e => setNewGym({...newGym, password: e.target.value})}
                    className="w-full bg-dark border border-gray-700 rounded-lg px-4 py-2.5 outline-none focus:border-primary text-white"
                  />
                </div>
                <div className="flex items-end">
                  <button className="w-full bg-primary hover:bg-secondary py-3 rounded-lg font-black text-[10px] tracking-[0.2em] transition-all transform active:scale-95 shadow-lg shadow-primary/20 uppercase">{t('create_client')}</button>
                </div>
              </form>
            </section>

            <section>
              <h3 className="text-2xl font-black mb-6 text-white italic tracking-tighter uppercase">{t('global_stats')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {adminData.gyms.map(g => (
                  <div key={g.gym_id} className="bg-surface p-6 rounded-2xl border border-gray-800 shadow-xl hover:border-primary/40 transition-colors group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex-1 pr-4">
                        <h4 className="text-xl font-black text-white group-hover:text-primary transition-colors truncate">{g.name}</h4>
                        <div className="flex items-center gap-1.5 mt-1 opacity-60">
                          <MapPin size={12} className="text-primary shrink-0" />
                          <span className="text-[10px] font-bold text-gray-400 truncate">{g.address || 'No address'}</span>
                        </div>
                        {g.phone && <div className="flex items-center gap-1.5 mt-0.5 opacity-50"><Phone size={11} className="text-gray-500 shrink-0" /><span className="text-[10px] text-gray-500 truncate">{g.phone}</span></div>}
                        {g.email && <div className="flex items-center gap-1.5 mt-0.5 opacity-50"><Mail size={11} className="text-gray-500 shrink-0" /><span className="text-[10px] text-gray-500 truncate">{g.email}</span></div>}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest shrink-0 ${g.is_active ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {g.is_active ? t('active').toUpperCase() : 'LOCKED'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-dark p-3 rounded-xl border border-gray-800/50 text-center">
                        <span className="text-[10px] text-gray-600 font-black uppercase block mb-1">{t('members_count')}</span>
                        <span className="text-lg font-black text-white">{g.member_count}</span>
                      </div>
                      <div className="bg-dark p-3 rounded-xl border border-gray-800/50 text-center">
                        <span className="text-[10px] text-gray-600 font-black uppercase block mb-1">{t('revenue')}</span>
                        <span className="text-lg font-black text-primary">MMK {g.total_revenue.toLocaleString()}</span>
                      </div>
                    </div>
                    {/* Gender Ratio Bar */}
                    <div className="mb-6">
                      <div className="flex justify-between text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        <span>Gender Distribution</span>
                        <span>M:{g.male_count} F:{g.female_count} L:{g.lgbt_count}</span>
                      </div>
                      <div className="h-1.5 w-full bg-dark rounded-full flex overflow-hidden border border-gray-800/50">
                        <div style={{ width: `${(g.male_count/g.member_count)*100 || 0}%` }} className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>
                        <div style={{ width: `${(g.female_count/g.member_count)*100 || 0}%` }} className="h-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.4)]"></div>
                        <div style={{ width: `${(g.lgbt_count/g.member_count)*100 || 0}%` }} className="h-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.4)]"></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 group/expiry">
                          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter block whitespace-nowrap">
                            {g.is_active ? `Expires: ${g.expires_at}` : 'NOT ACTIVATED'}
                          </span>
                          {g.is_active && (
                            <button 
                              onClick={() => handleEditGymExpiry(g)}
                              className="text-[8px] font-black text-primary opacity-0 group-hover/expiry:opacity-100 uppercase transition-opacity"
                            >
                              [Edit]
                            </button>
                          )}
                        </div>
                        {g.owner && (
                          <button 
                            onClick={() => handleAdminResetPassword(g.owner.id)}
                            className="text-[9px] font-black text-gray-600 hover:text-white uppercase tracking-widest block transition-colors"
                          >
                            Reset Pass
                          </button>
                        )}
                      </div>
                      
                      {/* Smarter Action Button */}
                      {!g.is_active ? (
                        <button 
                          onClick={() => generateAdminKey(g.name)}
                          className={`text-[10px] font-black uppercase tracking-widest transition-colors ${g.has_unused_key ? 'text-orange-400 opacity-60' : 'text-primary hover:text-white'}`}
                        >
                          {g.has_unused_key ? 'KEY ISSUED' : '+ ISSUE KEY'}
                        </button>
                      ) : (() => {
                        const daysLeft = Math.ceil((new Date(g.expires_at) - new Date()) / (1000 * 60 * 60 * 24));
                        if (daysLeft < 5) {
                          return (
                            <button 
                              onClick={() => generateAdminKey(g.name)}
                              className="text-[10px] font-black text-orange-500 hover:text-white uppercase tracking-widest transition-colors animate-pulse"
                            >
                              + EXTEND
                            </button>
                          );
                        }
                        return <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">✓ LICENSED</span>;
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-2xl font-black mb-6 text-white italic tracking-tighter uppercase">License Inventory</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {adminData.licenses.map(l => (
                  <div key={l.id} className="bg-surface p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col gap-4 relative group">
                    <div className="flex justify-between items-center">
                      <LicenseKey licenseKey={l.key} onNotify={notify} />
                      <span className={`px-3 py-1 rounded-full text-[8px] font-black tracking-widest ${l.is_used ? 'bg-gray-800 text-gray-500' : 'bg-orange-500/10 text-orange-500'}`}>
                        {l.is_used ? 'USED' : 'AVAILABLE'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest block">Reference</span>
                      <p className="text-sm font-bold text-white truncate">{l.gym_name}</p>
                      <p className="text-[10px] text-gray-600 font-medium">Valid until {l.expires_at}</p>
                    </div>

                    {l.is_used && (
                      <button 
                        onClick={() => handleClearUsedKeys()}
                        className="mt-2 text-[8px] font-black text-gray-600 hover:text-red-500 uppercase tracking-widest border border-gray-800/50 hover:border-red-500/20 py-1.5 rounded transition-all"
                      >
                        REMOVE FROM HISTORY
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase">Error Logs</h3>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest">{errorLogs.length} entries</span>
                  {errorLogs.length > 0 && (
                    <button
                      onClick={handleClearErrorLogs}
                      className="text-[10px] font-black text-red-500/60 hover:text-red-500 uppercase tracking-widest border border-red-500/20 hover:border-red-500/40 px-3 py-1.5 rounded-lg transition-all"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>
              {errorLogs.length === 0 ? (
                <div className="bg-surface border border-gray-800 rounded-2xl p-10 text-center">
                  <span className="text-4xl mb-3 block">✅</span>
                  <p className="text-gray-600 font-black uppercase tracking-widest text-xs">No errors logged. System is healthy.</p>
                </div>
              ) : (
                <div className="bg-surface border border-gray-800 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800 bg-dark/30">
                          <th className="px-5 py-3 font-black">Timestamp (UTC)</th>
                          <th className="px-5 py-3 font-black">Gym ID</th>
                          <th className="px-5 py-3 font-black">Route</th>
                          <th className="px-5 py-3 font-black">Error</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/50">
                        {errorLogs.map(log => (
                          <tr key={log.id} className="hover:bg-white/5 transition-colors group">
                            <td className="px-5 py-3 font-mono text-[10px] text-gray-500 whitespace-nowrap">{log.timestamp.replace('T', ' ').split('.')[0]}</td>
                            <td className="px-5 py-3">
                              <span className="text-[10px] font-black text-primary/70 font-mono">{log.gym_id ? log.gym_id.slice(0, 8) + '…' : '—'}</span>
                            </td>
                            <td className="px-5 py-3">
                              <span className="text-[10px] font-black text-gray-400 bg-dark px-2 py-0.5 rounded font-mono">{log.route || '—'}</span>
                            </td>
                            <td className="px-5 py-3 text-xs text-red-400 max-w-md truncate" title={log.error_message}>{log.error_message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

const AppRoutes = () => {
  const { user, gym, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-dark flex flex-col items-center justify-center">
      <Activity size={64} className="text-primary animate-pulse mb-8" />
      <div className="text-primary font-black uppercase tracking-[0.5em] text-xs">Initializing Pulse...</div>
    </div>
  );
  if (!user) return <LoginPage />;
  if (gym && !gym.is_active) return <ActivationPage />;
  return <Dashboard />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;

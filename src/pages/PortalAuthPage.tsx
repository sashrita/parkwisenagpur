import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, ShieldCheck, Store, User, AlertCircle } from 'lucide-react';
import { useAuth, PortalRole } from '../context/AuthContext';

const ROLE_META: Record<PortalRole, { title: string; subtitle: string; icon: any; target: string }> = {
  citizen: {
    title: 'Citizen Portal',
    subtitle: 'Find nearby spaces, view live prices & distance, inquire or confirm bookings.',
    icon: User,
    target: '/app',
  },
  shopkeeper: {
    title: 'Shopkeeper Portal',
    subtitle: 'Browse sites, book single or mass slots, and list your parking area.',
    icon: Store,
    target: '/shopkeeper',
  },
  admin: {
    title: 'Municipal Admin Portal',
    subtitle: 'Monitor city analytics, verify shopkeeper listings, and manage zones.',
    icon: ShieldCheck,
    target: '/admin',
  },
};

export const PortalAuthPage: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const validRole: PortalRole = role === 'shopkeeper' || role === 'admin' ? role : 'citizen';
  const meta = ROLE_META[validRole];
  const Icon = meta.icon;

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [identifier, setIdentifier] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = login(validRole, identifier, password);
      if (!res.ok) {
        setError(res.error || 'Login rejected.');
        return;
      }
      navigate(meta.target, { replace: true });
    } else {
      const res = signup(validRole, firstName, lastName, email, phone, password);
      if (!res.ok) {
        setError(res.error || 'Sign up failed.');
        return;
      }
      navigate(meta.target, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col">
      <header className="bg-black text-white px-4 sm:px-8 h-16 flex items-center justify-between border-b border-orange-500">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <span>ParkWise Nagpur</span>
        </Link>
        <Link to="/" className="text-xs font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portals
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl mx-auto flex items-center justify-center bg-orange-50 text-orange-600 border border-orange-200">
              <Icon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-black">{meta.title}</h1>
            <p className="text-xs text-neutral-500">{meta.subtitle}</p>
          </div>

          <div className="grid grid-cols-2 bg-neutral-100 p-1 rounded-xl text-xs font-semibold">
            <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`py-2 rounded-lg transition ${mode === 'login' ? 'bg-black text-white' : 'text-neutral-600'}`}>Login</button>
            <button type="button" onClick={() => { setMode('signup'); setError(''); }} className={`py-2 rounded-lg transition ${mode === 'signup' ? 'bg-black text-white' : 'text-neutral-600'}`}>Sign Up</button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {mode === 'login' ? (
              <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Username or Email" className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500" />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500" />
                  <input required value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500" />
                </div>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Contact Number" className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500" />
              </>
            )}
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500" />
            <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg transition shadow-sm">
              {mode === 'login' ? `Login to ${meta.title}` : `Create ${meta.title} Account`}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

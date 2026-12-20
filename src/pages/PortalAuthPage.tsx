import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, ShieldCheck, Store, User } from 'lucide-react';
import { useAuth, PortalRole } from '../context/AuthContext';

const ROLE_META: Record<PortalRole, { title: string; subtitle: string; icon: any; target: string; badge: string }> = {
  citizen: {
    title: 'Citizen App',
    subtitle: 'Find nearby spaces, view live prices & distance, inquire or confirm bookings.',
    icon: User,
    target: '/app',
    badge: 'bg-blue-50 text-[#1E6BFF]',
  },
  shopkeeper: {
    title: 'Shopkeeper Portal',
    subtitle: 'Manage shop parking, flexible pricing, and mass/bulk bookings.',
    icon: Store,
    target: '/shopkeeper',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  admin: {
    title: 'Municipal Admin Portal',
    subtitle: 'Monitor city analytics, booking statuses, map spots, and municipal operations.',
    icon: ShieldCheck,
    target: '/admin',
    badge: 'bg-slate-100 text-[#0F1B2D]',
  },
};

export const PortalAuthPage: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const validRole: PortalRole = role === 'shopkeeper' || role === 'admin' ? role : 'citizen';
  const meta = ROLE_META[validRole];
  const Icon = meta.icon;

  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(validRole, name || (validRole === 'admin' ? 'NMC Officer' : validRole === 'shopkeeper' ? 'Shop Owner' : 'Citizen'), email);
    navigate(meta.target, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-[#0F1B2D]">
          <div className="w-8 h-8 rounded-lg bg-[#1E6BFF] text-white flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <span>ParkWise Nagpur</span>
        </Link>
        <Link to="/" className="text-xs font-semibold text-slate-600 hover:text-[#0F1B2D] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portals
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="text-center space-y-2">
            <div className={`w-12 h-12 rounded-xl mx-auto flex items-center justify-center ${meta.badge}`}>
              <Icon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[#0F1B2D]">{meta.title}</h1>
            <p className="text-xs text-slate-500">{meta.subtitle}</p>
          </div>

          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-lg transition ${mode === 'login' ? 'bg-white text-[#0F1B2D] shadow-sm' : 'text-slate-500'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`py-2 rounded-lg transition ${mode === 'signup' ? 'bg-white text-[#0F1B2D] shadow-sm' : 'text-slate-500'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {mode === 'signup' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]"
                />
              </div>
            )}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={`${validRole}@parkwise.in`}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#1E6BFF] hover:bg-[#1554D1] text-white font-semibold py-2.5 rounded-lg transition shadow-sm"
            >
              {mode === 'login' ? `Login to ${meta.title}` : `Create ${meta.title} Account`}
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400">
            Strict role isolation enabled: you can only access the <strong>{validRole}</strong> domain while logged in.
          </p>
        </div>
      </main>
    </div>
  );
};

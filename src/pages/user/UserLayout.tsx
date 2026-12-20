import React from 'react';
import { Outlet } from 'react-router-dom';
import { MapPin, LogOut, PhoneCall } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserLayout: React.FC = () => {
  const { logout } = useAuth();
  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col items-center">
      <div className="w-full max-w-lg min-h-screen bg-white shadow-sm flex flex-col">
        <header className="sticky top-0 z-20 bg-black text-white px-4 h-14 flex items-center justify-between border-b border-orange-500">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0"><MapPin className="w-4 h-4" /></div>
            <div className="leading-tight">
              <div className="text-sm font-bold">ParkWise</div>
              <div className="text-[10px] text-orange-400">Citizen Portal</div>
            </div>
          </div>
          <button onClick={logout} className="text-xs font-semibold text-orange-400 border border-orange-500/40 px-2.5 py-1.5 rounded-lg hover:bg-neutral-900 flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> Logout</button>
        </header>
        <main className="flex-1 bg-neutral-50"><Outlet /></main>
        <footer className="bg-black text-white px-4 py-3 text-[11px] flex items-center justify-between border-t border-orange-500">
          <span className="flex items-center gap-1.5"><PhoneCall className="w-3.5 h-3.5 text-orange-400" /> Helpline: <strong className="text-orange-400">1800-233-4567</strong></span>
          <span>Contact: <strong>+91 712 256 7001</strong></span>
        </footer>
      </div>
    </div>
  );
};

import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { MapPin, Home, Flag, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserLayout: React.FC = () => {
  const { logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-[#EEF2F6] flex flex-col items-center">
      {/* Mobile-first app container that adapts cleanly to phone, tablet & desktop */}
      <div className="w-full max-w-lg min-h-screen bg-[#F5F7FA] shadow-sm flex flex-col relative">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1E6BFF] text-white flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-[#0F1B2D]">ParkWise</div>
              <div className="text-[10px] text-slate-500">Citizen App</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-xs font-semibold text-red-600 border border-red-200 bg-white px-2.5 py-1.5 rounded-lg hover:bg-red-50 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </header>

        <main className="flex-1 pb-20">
          <Outlet />
        </main>

        <nav className="fixed bottom-0 w-full max-w-lg bg-white border-t border-slate-200 h-16 grid grid-cols-2 z-20">
          <Link
            to="/app"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              pathname === '/app' ? 'text-[#1E6BFF]' : 'text-slate-500'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </Link>
          <Link
            to="/app/report"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              pathname === '/app/report' ? 'text-[#1E6BFF]' : 'text-slate-500'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>Report Status</span>
          </Link>
        </nav>
      </div>
    </div>
  );
};

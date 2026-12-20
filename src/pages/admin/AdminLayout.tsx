import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutGrid, MapPin, Map, BarChart3, Users, Database, FileText, Settings, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutGrid },
  { to: '/admin/zones', label: 'Parking Zones', icon: MapPin },
  { to: '/admin/map', label: 'Map Management', icon: Map },
  { to: '/admin/analytics', label: 'Demand Analytics', icon: BarChart3 },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/data-sources', label: 'Data Sources', icon: Database },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
];

export const AdminLayout: React.FC = () => {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-neutral-100">
      <aside className={`fixed inset-y-0 left-0 z-30 w-60 bg-white text-black border-r border-neutral-200 flex flex-col transition-transform ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-16 px-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center"><MapPin className="w-4 h-4" /></div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-black">ParkWise</div>
              <div className="text-[10px] text-orange-600 font-semibold">Municipal Admin Portal</div>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden text-neutral-600"><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  active ? 'bg-orange-500 text-white shadow-sm' : 'text-neutral-700 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" /><span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-neutral-200">
          <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-black hover:bg-neutral-100">
            <LogOut className="w-4 h-4 text-orange-600" /> Logout
          </button>
        </div>
      </aside>

      <div className="lg:ml-60 flex flex-col min-h-screen min-w-0">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="lg:hidden p-1.5 rounded-lg border border-neutral-200"><Menu className="w-5 h-5 text-black" /></button>
            <span className="text-sm font-bold text-black">ParkWise Nagpur</span>
          </div>
          <span className="text-xs text-neutral-500 hidden sm:inline">Integrated Public &amp; Private Operations</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden"><Outlet /></main>
      </div>
    </div>
  );
};

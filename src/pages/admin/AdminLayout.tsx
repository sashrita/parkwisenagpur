import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  FileText,
  Map,
  BarChart3,
  Users,
  Database,
  ScrollText,
  Settings,
  Store,
} from 'lucide-react';
import { Logo } from '../../components/Logo';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/zones', label: 'Parking Zones', icon: MapPin },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/map', label: 'Map Management', icon: Map },
  { to: '/admin/analytics', label: 'Demand Analytics', icon: BarChart3 },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/data-sources', label: 'Data Sources', icon: Database },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const AdminLayout: React.FC = () => (
  <div className="min-h-screen flex bg-[#F4F7FC]">
    <aside className="w-60 bg-[#0F1B2D] text-slate-300 flex flex-col shrink-0">
      <div className="p-5 border-b border-slate-800">
        <Link to="/">
          <Logo dark subtitle="Municipal Admin Portal" />
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive ? 'bg-[#1E6BFF] text-white' : 'text-slate-300 hover:bg-[#17253B]'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800 space-y-2 text-xs">
        <Link to="/shopkeeper" className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300">
          <Store className="w-3.5 h-3.5" /> Shopkeeper Portal
        </Link>
        <Link to="/app" className="flex items-center gap-2 text-slate-400 hover:text-white">
          <MapPin className="w-3.5 h-3.5" /> Citizen App
        </Link>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="bg-white border-b border-slate-200 px-6 h-14 flex items-center justify-between">
        <div className="text-sm font-semibold text-[#0F1B2D]">ParkWise Nagpur</div>
        <div className="text-xs font-medium text-slate-500">Integrated Public &amp; Private Operations</div>
      </header>
      <main className="p-6 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  </div>
);

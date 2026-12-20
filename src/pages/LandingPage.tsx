import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, User, Store, ShieldCheck, ArrowRight } from 'lucide-react';

const PORTALS = [
  {
    to: '/auth/citizen',
    title: 'Citizen App',
    desc: 'View available spaces, timings, pricing, distance from current location, and send booking inquiries or confirmations.',
    icon: User,
  },
  {
    to: '/auth/shopkeeper',
    title: 'Shopkeeper Portal',
    desc: 'Manage unused shop parking spaces, flexible pricing tiers, and submit single or mass bookings.',
    icon: Store,
  },
  {
    to: '/auth/admin',
    title: 'Municipal Admin Portal',
    desc: 'Monitor Nagpur demand, revenue, booking confirmations, verification requests, and city map zones.',
    icon: ShieldCheck,
  },
];

export const LandingPage: React.FC = () => (
  <div className="min-h-screen bg-neutral-100 flex flex-col">
    <header className="bg-black text-white px-4 sm:px-8 h-16 flex items-center justify-between border-b border-orange-500">
      <div className="flex items-center gap-2.5 font-bold">
        <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center">
          <MapPin className="w-4 h-4" />
        </div>
        <span>ParkWise Nagpur</span>
      </div>
      <span className="text-xs text-orange-400 font-medium hidden sm:inline">Smart Urban Parking Platform</span>
    </header>

    <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center max-w-2xl mb-10 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
          <MapPin className="w-3.5 h-3.5" /> Smart Urban Parking Platform
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-black tracking-tight">ParkWise Nagpur</h1>
        <p className="text-sm text-neutral-600">
          Separate, dedicated portals for Citizens, Shopkeepers, and Municipal Administrators.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 w-full max-w-5xl">
        {PORTALS.map(({ to, title, desc, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="bg-white border border-neutral-200 hover:border-orange-500 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-black">{title}</h2>
              <p className="text-xs text-neutral-600 leading-relaxed">{desc}</p>
            </div>
            <div className="mt-6 pt-3 border-t border-neutral-100 text-xs font-semibold text-orange-600 flex items-center gap-1.5 group-hover:translate-x-0.5 transition">
              Login / Sign Up <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </main>
  </div>
);

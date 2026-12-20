import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Store, ShieldCheck, ArrowRight } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-[#0F1B2D]">
          <div className="w-8 h-8 rounded-lg bg-[#1E6BFF] text-white flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <span>ParkWise Nagpur</span>
        </div>
        <div className="text-xs text-slate-500 hidden sm:block">Select your portal to Login or Sign Up</div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-[#1E6BFF] px-3 py-1 rounded-full text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5" /> Smart Urban Parking Platform
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0F1B2D] tracking-tight">ParkWise Nagpur</h1>
          <p className="text-sm sm:text-base text-slate-600">
            Separate, dedicated portals for Citizens, Shopkeepers, and Municipal Administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
          <Link to="/auth/citizen" className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-[#1E6BFF] transition flex flex-col">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1E6BFF] flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[#0F1B2D]">Citizen App</h2>
            <p className="text-xs text-slate-500 mt-2 flex-1">
              View available spaces, timings, pricing, distance from current location, and send booking inquiries or confirmations.
            </p>
            <div className="mt-5 text-xs font-semibold text-[#1E6BFF] flex items-center gap-1 group-hover:gap-2 transition-all">
              Login / Sign Up <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link to="/auth/shopkeeper" className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-500 transition flex flex-col">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Store className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[#0F1B2D]">Shopkeeper Portal</h2>
            <p className="text-xs text-slate-500 mt-2 flex-1">
              Manage unused shop parking spaces, flexible pricing tiers, and submit mass/bulk bookings for events or staff.
            </p>
            <div className="mt-5 text-xs font-semibold text-emerald-700 flex items-center gap-1 group-hover:gap-2 transition-all">
              Login / Sign Up <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link to="/auth/admin" className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-[#0F1B2D] transition flex flex-col">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0F1B2D] flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[#0F1B2D]">Municipal Admin Portal</h2>
            <p className="text-xs text-slate-500 mt-2 flex-1">
              Monitor Nagpur demand, booking confirmations, holds, cancellations, historical trends, and city map zones.
            </p>
            <div className="mt-5 text-xs font-semibold text-[#0F1B2D] flex items-center gap-1 group-hover:gap-2 transition-all">
              Login / Sign Up <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
};

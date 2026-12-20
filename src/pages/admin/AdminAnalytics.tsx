import React, { useMemo, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { formatTimeAgo } from '../../lib/availability';

type IntervalKey = '2m' | '10m' | '15m' | '30m' | '1h' | 'historical';

const INTERVAL_CONFIG: Record<IntervalKey, { label: string; stepMins: number; bars: number; scale: number }> = {
  '2m': { label: '2 Min', stepMins: 2, bars: 12, scale: 1 },
  '10m': { label: '10 Min', stepMins: 10, bars: 12, scale: 2.5 },
  '15m': { label: '15 Min', stepMins: 15, bars: 12, scale: 3.5 },
  '30m': { label: '30 Min', stepMins: 30, bars: 12, scale: 5 },
  '1h': { label: '1 Hr', stepMins: 60, bars: 12, scale: 8 },
  historical: { label: 'Historical (14d)', stepMins: 1440, bars: 14, scale: 20 },
};

const FRESHNESS = [
  { name: 'Fresh (<15m)', value: 52, color: '#F97316' },
  { name: 'Recent (15–60m)', value: 28, color: '#0A0A0A' },
  { name: 'Stale (>60m)', value: 14, color: '#FB923C' },
  { name: 'Unknown', value: 6, color: '#94A3B8' },
];

export const AdminAnalytics: React.FC = () => {
  const { zones, reports } = useApp();
  const [interval, setInterval] = useState<IntervalKey>('15m');

  const bookingData = useMemo(() => {
    const cfg = INTERVAL_CONFIG[interval];
    const now = Date.now();
    return Array.from({ length: cfg.bars }, (_, idx) => {
      const i = cfg.bars - 1 - idx;
      const t = new Date(now - i * cfg.stepMins * 60000);
      const timeLabel = interval === 'historical'
        ? t.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
        : t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
      const wave = Math.sin((idx + cfg.bars) * 0.8) * 0.3 + 1;
      const confirmed = Math.max(4, Math.round((12 + (idx % 4) * 3) * cfg.scale * wave));
      const onHold = Math.max(2, Math.round((5 + ((idx + 1) % 3) * 2) * cfg.scale * (1.2 - wave * 0.2)));
      const cancelled = Math.max(1, Math.round((3 + ((idx + 2) % 3)) * cfg.scale));
      return { time: timeLabel, confirmed, onHold, cancelled };
    });
  }, [interval]);

  const byLoc: Record<string, { name: string; capacity: number; demand: number }> = {};
  zones.forEach((z) => {
    if (!byLoc[z.locality]) byLoc[z.locality] = { name: z.locality, capacity: 0, demand: 0 };
    byLoc[z.locality].capacity += z.capacity;
    byLoc[z.locality].demand += Math.max(0, z.capacity - z.available_spaces);
  });
  const locData = Object.values(byLoc);

  // Complete Revenue Breakdown per zone
  const revenueBreakdown = useMemo(() => {
    return zones.map((z, idx) => {
      const singleRev = Math.max(0, Math.round(z.capacity - z.available_spaces) + idx * 2) * z.pricing.visitor * 2;
      const massRev = Math.max(1, Math.round(z.capacity * 0.15)) * z.pricing.visitor * 4;
      const monthlyRate = z.pricing.regular_customer * 120 || 1200;
      const monthlyRev = Math.max(1, Math.round(z.capacity * 0.08)) * monthlyRate;
      const total = singleRev + massRev + monthlyRev;
      return { zone: z, singleRev, massRev, monthlyRev, total };
    });
  }, [zones]);

  const grandSingle = revenueBreakdown.reduce((s, r) => s + r.singleRev, 0);
  const grandMass = revenueBreakdown.reduce((s, r) => s + r.massRev, 0);
  const grandMonthly = revenueBreakdown.reduce((s, r) => s + r.monthlyRev, 0);
  const grandTotal = grandSingle + grandMass + grandMonthly;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-black">Demand Analytics &amp; Revenue Breakdown</h1>

      {/* Revenue Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
          <div className="text-[11px] font-medium text-neutral-500">Single Bookings Revenue</div>
          <div className="text-xl font-bold text-black mt-1">₹{grandSingle.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
          <div className="text-[11px] font-medium text-neutral-500">Mass Bookings Revenue</div>
          <div className="text-xl font-bold text-orange-600 mt-1">₹{grandMass.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
          <div className="text-[11px] font-medium text-neutral-500">Monthly Passes Revenue</div>
          <div className="text-xl font-bold text-black mt-1">₹{grandMonthly.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-black text-white rounded-xl p-4 shadow-sm border-l-4 border-orange-500">
          <div className="text-[11px] font-medium text-orange-400">Grand Total Revenue</div>
          <div className="text-xl font-bold mt-1">₹{grandTotal.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Complete Revenue Breakdown Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
        <div className="p-3 sm:p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-black">Complete Zone-wise Revenue Breakdown</h2>
          <span className="text-xs font-semibold text-orange-600">Total: ₹{grandTotal.toLocaleString('en-IN')}</span>
        </div>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
            <tr>
              <th className="p-2.5 sm:p-3.5">Parking Location</th>
              <th className="p-2.5 sm:p-3.5">Locality</th>
              <th className="p-2.5 sm:p-3.5 text-right">Single Bookings</th>
              <th className="p-2.5 sm:p-3.5 text-right">Mass Bookings</th>
              <th className="p-2.5 sm:p-3.5 text-right">Monthly Passes</th>
              <th className="p-2.5 sm:p-3.5 text-right">Total Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {revenueBreakdown.map(({ zone, singleRev, massRev, monthlyRev, total }) => (
              <tr key={zone.id} className="hover:bg-neutral-50">
                <td className="p-2.5 sm:p-3.5 font-semibold text-black">{zone.name}</td>
                <td className="p-2.5 sm:p-3.5 text-neutral-600">{zone.locality}</td>
                <td className="p-2.5 sm:p-3.5 text-right">₹{singleRev.toLocaleString('en-IN')}</td>
                <td className="p-2.5 sm:p-3.5 text-right">₹{massRev.toLocaleString('en-IN')}</td>
                <td className="p-2.5 sm:p-3.5 text-right">₹{monthlyRev.toLocaleString('en-IN')}</td>
                <td className="p-2.5 sm:p-3.5 text-right font-bold text-orange-600">₹{total.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold text-black">Booking Status Overview</h2>
          <div className="flex flex-wrap items-center gap-1 bg-neutral-100 p-1 rounded-lg">
            {(Object.keys(INTERVAL_CONFIG) as IntervalKey[]).map((key) => (
              <button key={key} onClick={() => setInterval(key)} className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-bold transition ${interval === key ? 'bg-orange-500 text-white' : 'text-neutral-600'}`}>
                {INTERVAL_CONFIG[key].label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-72 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            {interval === 'historical' ? (
              <LineChart data={bookingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="confirmed" name="Confirmed" stroke="#F97316" strokeWidth={2.5} />
                <Line type="monotone" dataKey="onHold" name="On Hold" stroke="#0A0A0A" strokeWidth={2.5} />
                <Line type="monotone" dataKey="cancelled" name="Cancelled" stroke="#9CA3AF" strokeWidth={2.5} />
              </LineChart>
            ) : (
              <BarChart data={bookingData} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="confirmed" name="Confirmed" fill="#F97316" radius={[3, 3, 0, 0]} />
                <Bar dataKey="onHold" name="On Hold" fill="#0A0A0A" radius={[3, 3, 0, 0]} />
                <Bar dataKey="cancelled" name="Cancelled" fill="#9CA3AF" radius={[3, 3, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Report Results — NO Actions column */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
        <div className="p-3 sm:p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-black">Report Results</h2>
          <span className="text-xs font-semibold text-neutral-600">{reports.length} Total Reports</span>
        </div>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
            <tr>
              <th className="p-2.5 sm:p-3.5">Location</th>
              <th className="p-2.5 sm:p-3.5">Submitted By</th>
              <th className="p-2.5 sm:p-3.5">Availability</th>
              <th className="p-2.5 sm:p-3.5">Time</th>
              <th className="p-2.5 sm:p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-neutral-50">
                <td className="p-2.5 sm:p-3.5 font-semibold text-black">{r.zone_name}</td>
                <td className="p-2.5 sm:p-3.5 text-neutral-600">{'Citizen User'}</td>
                <td className="p-2.5 sm:p-3.5 text-neutral-700">{r.is_full ? 'Full' : `${r.reported_available_spaces} spaces`}</td>
                <td className="p-2.5 sm:p-3.5 text-neutral-500">{formatTimeAgo(r.submitted_at)}</td>
                <td className="p-2.5 sm:p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${r.status === 'approved' ? 'bg-orange-50 text-orange-700' : 'bg-neutral-100 text-neutral-700'}`}>{r.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-black mb-4">Daily Parking Demand vs Capacity by Locality</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="capacity" name="Capacity" fill="#0A0A0A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="demand" name="Demand (Occupied)" fill="#F97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-black mb-4">Report Freshness</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6 h-auto sm:h-56">
            <div className="w-44 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={FRESHNESS} innerRadius={44} outerRadius={72} dataKey="value">
                    {FRESHNESS.map((e) => <Cell key={e.name} fill={e.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs">
              {FRESHNESS.map((f) => (
                <div key={f.name} className="flex items-center gap-2 font-medium text-neutral-700">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: f.color }} /> {f.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

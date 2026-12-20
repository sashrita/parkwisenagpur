import React, { useMemo, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';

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
  { name: 'Fresh (<15m)', value: 52, color: '#1E6BFF' },
  { name: 'Recent (15–60m)', value: 28, color: '#10B981' },
  { name: 'Stale (>60m)', value: 14, color: '#F59E0B' },
  { name: 'Unknown', value: 6, color: '#94A3B8' },
];

export const AdminAnalytics: React.FC = () => {
  const { zones } = useApp();
  const [interval, setInterval] = useState<IntervalKey>('15m');

  const bookingData = useMemo(() => {
    const cfg = INTERVAL_CONFIG[interval];
    const now = Date.now();
    return Array.from({ length: cfg.bars }, (_, idx) => {
      const i = cfg.bars - 1 - idx;
      const t = new Date(now - i * cfg.stepMins * 60000);
      const timeLabel =
        interval === 'historical'
          ? t.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
          : t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

      const wave = Math.sin((idx + cfg.bars) * 0.8) * 0.3 + 1;
      const confirmed = Math.max(4, Math.round((12 + (idx % 4) * 3) * cfg.scale * wave));
      const onHold = Math.max(2, Math.round((5 + ((idx + 1) % 3) * 2) * cfg.scale * (1.2 - wave * 0.2)));
      const cancelled = Math.max(1, Math.round((3 + ((idx + 2) % 3)) * cfg.scale));
      return { time: timeLabel, confirmed, onHold, cancelled };
    });
  }, [interval]);

  const byLoc: Record<string, number> = {};
  zones.forEach((z) => { byLoc[z.locality] = (byLoc[z.locality] || 0) + z.capacity; });
  const locData = Object.entries(byLoc).map(([name, capacity]) => ({ name, capacity }));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-[#0F1B2D]">Demand Analytics Dashboard</h1>

      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#0F1B2D]">
              Booking Status Overview — {interval === 'historical' ? 'Historical Data' : 'Live Interval'}
            </h2>
            <p className="text-[11px] text-slate-500">
              Confirmed (Green), On Hold (Orange), and Cancelled (Red) plotted on the same graph.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {(Object.keys(INTERVAL_CONFIG) as IntervalKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setInterval(key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-bold transition ${
                  interval === key ? 'bg-[#1E6BFF] text-white shadow-sm' : 'text-slate-600 hover:text-[#0F1B2D]'
                }`}
              >
                {INTERVAL_CONFIG[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            {interval === 'historical' ? (
              <LineChart data={bookingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="confirmed" name="Confirmed" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="onHold" name="On Hold" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="cancelled" name="Cancelled" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            ) : (
              <BarChart data={bookingData} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="confirmed" name="Confirmed" fill="#10B981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="onHold" name="On Hold" fill="#F59E0B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="cancelled" name="Cancelled" fill="#EF4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#0F1B2D] mb-4">Daily Parking Demand by Locality</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="capacity" fill="#1E6BFF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#0F1B2D] mb-4">Report Freshness</h2>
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
                <div key={f.name} className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: f.color }} />
                  {f.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

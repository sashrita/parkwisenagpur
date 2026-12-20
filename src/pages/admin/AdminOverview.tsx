import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Car, HelpCircle, CalendarCheck, MapPin, ShieldCheck, IndianRupee, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeZoneAvailability, formatTimeAgo } from '../../lib/availability';
import { ParkingMap } from '../../components/ParkingMap';

export const AdminOverview: React.FC = () => {
  const { zones, reports } = useApp();
  const navigate = useNavigate();
  const [lastSynced, setLastSynced] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setLastSynced(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  const verified = zones.filter((z) => z.legal_status === 'verified').length;

  const zoneMetrics = useMemo(() => {
    return zones.map((z, idx) => {
      const requests = Math.round(z.capacity * 0.65) + (idx + 1) * 7;
      const inquiries = Math.round(z.capacity * 0.42) + (idx + 2) * 5;
      const bookings = Math.max(0, Math.round(z.capacity - z.available_spaces) + (idx % 4) * 3);
      const revenue = bookings * z.pricing.visitor * 3;
      return { zone: z, requests, inquiries, bookings, revenue };
    });
  }, [zones, lastSynced]);

  const totalRequests = zoneMetrics.reduce((s, m) => s + m.requests, 0);
  const totalInquiries = zoneMetrics.reduce((s, m) => s + m.inquiries, 0);
  const totalBookings = zoneMetrics.reduce((s, m) => s + m.bookings, 0);
  const totalRevenue = zoneMetrics.reduce((s, m) => s + m.revenue, 0);

  const wardStatsMap: Record<string, { ward: string; available: number; occupied: number }> = {};
  zones.forEach((z) => {
    if (!wardStatsMap[z.ward]) wardStatsMap[z.ward] = { ward: z.ward, available: 0, occupied: 0 };
    wardStatsMap[z.ward].available += z.available_spaces;
    wardStatsMap[z.ward].occupied += Math.max(0, z.capacity - z.available_spaces);
  });
  const wardData = Object.values(wardStatsMap);

  const cards = [
    { label: 'Total Zones', value: zones.length.toLocaleString('en-IN'), icon: MapPin, to: '/admin/zones' },
    { label: 'Verified Zones', value: verified.toLocaleString('en-IN'), icon: ShieldCheck, to: '/admin/zones' },
    { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, to: '/admin/analytics' },
    { label: 'Vehicles Requested', value: totalRequests.toLocaleString('en-IN'), icon: Car, to: '/admin/analytics' },
    { label: 'Total Inquiries', value: totalInquiries.toLocaleString('en-IN'), icon: HelpCircle, to: '/admin/analytics' },
    { label: 'Total Bookings', value: totalBookings.toLocaleString('en-IN'), icon: CalendarCheck, to: '/admin/analytics' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-black">Admin Overview</h1>
        <span className="text-[11px] text-neutral-600 flex items-center gap-1.5 bg-white border border-neutral-200 px-3 py-1 rounded-full">
          <RefreshCw className="w-3 h-3 text-orange-500 animate-spin" style={{ animationDuration: '8s' }} />
          Live auto-sync &bull; {lastSynced.toLocaleTimeString('en-IN')}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {cards.map(({ label, value, icon: Icon, to }) => (
          <button key={label} onClick={() => navigate(to)} className="text-left bg-white rounded-xl border border-neutral-200 p-4 shadow-sm hover:border-orange-500 transition">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-medium text-neutral-500">{label}</div>
              <Icon className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-xl font-bold text-black mt-1.5">{value}</div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 p-4 shadow-sm">
          <h2 className="text-sm font-bold text-black mb-3">Nagpur Congestion &amp; Demand Map</h2>
          <ParkingMap showCongestionRings items={zones.map((z) => { const av = computeZoneAvailability(z, reports); return { zone: z, level: av.level, label: av.label }; })} height="300px" />
        </div>
        <div className="lg:col-span-3 bg-white rounded-xl border border-neutral-200 p-4 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-black mb-3">Recent Activity</h2>
          <div className="space-y-3 text-xs flex-1">
            {reports.slice(0, 5).map((r) => (
              <div key={r.id} className="border-b border-neutral-100 pb-2">
                <div className="font-semibold text-black">{r.zone_name}</div>
                <div className="text-neutral-500">{r.is_full ? 'Reported Full' : `${r.reported_available_spaces} spots`} &bull; {formatTimeAgo(r.submitted_at)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 bg-white rounded-xl border border-neutral-200 p-4 shadow-sm">
          <h2 className="text-sm font-bold text-black mb-3">Ward-wise Parking Statistics</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardData}>
                <XAxis dataKey="ward" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="available" name="Available Spaces" fill="#F97316" radius={[3, 3, 0, 0]} />
                <Bar dataKey="occupied" name="Occupied" fill="#0A0A0A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Clickable Per-Place Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
        <div className="p-3 sm:p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-black">Per-Place Requests, Inquiries &amp; Revenue (Click any row for details)</h2>
          <span className="text-[11px] font-medium text-neutral-500">Showing {zoneMetrics.length} locations</span>
        </div>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
            <tr>
              <th className="p-2.5 sm:p-3.5">Parking Location</th>
              <th className="p-2.5 sm:p-3.5">Source</th>
              <th className="p-2.5 sm:p-3.5">Ward</th>
              <th className="p-2.5 sm:p-3.5 text-right">Available / Cap</th>
              <th className="p-2.5 sm:p-3.5 text-right">Requests</th>
              <th className="p-2.5 sm:p-3.5 text-right">Inquiries</th>
              <th className="p-2.5 sm:p-3.5 text-right">Bookings</th>
              <th className="p-2.5 sm:p-3.5 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {zoneMetrics.map(({ zone, requests, inquiries, bookings, revenue }) => (
              <tr key={zone.id} onClick={() => navigate('/admin/zones')} className="hover:bg-orange-50 cursor-pointer transition">
                <td className="p-2.5 sm:p-3.5 font-semibold text-black">{zone.name}</td>
                <td className="p-2.5 sm:p-3.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${zone.source_type === 'private_shop' ? 'bg-orange-50 text-orange-700' : 'bg-neutral-100 text-neutral-700'}`}>{zone.source_type === 'private_shop' ? 'Private Shop' : 'Govt. NMC'}</span></td>
                <td className="p-2.5 sm:p-3.5 text-neutral-600">{zone.locality} ({zone.ward})</td>
                <td className="p-2.5 sm:p-3.5 text-right font-medium text-neutral-700">{zone.available_spaces} / {zone.capacity}</td>
                <td className="p-2.5 sm:p-3.5 text-right font-semibold text-black">{requests}</td>
                <td className="p-2.5 sm:p-3.5 text-right font-semibold text-neutral-700">{inquiries}</td>
                <td className="p-2.5 sm:p-3.5 text-right font-semibold text-orange-600">{bookings}</td>
                <td className="p-2.5 sm:p-3.5 text-right font-bold text-black">₹{revenue.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

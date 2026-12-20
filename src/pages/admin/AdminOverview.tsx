import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Car, HelpCircle, CalendarCheck, MapPin, ShieldCheck, Store } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeZoneAvailability, formatTimeAgo } from '../../lib/availability';
import { ParkingMap } from '../../components/ParkingMap';

export const AdminOverview: React.FC = () => {
  const { zones, reports } = useApp();
  const verified = zones.filter((z) => z.legal_status === 'verified').length;
  const shopSpaces = zones.filter((z) => z.source_type === 'private_shop').length;

  const zoneMetrics = useMemo(() => {
    return zones.map((z, idx) => {
      const requests = Math.round(z.capacity * 0.65) + (idx + 1) * 7;
      const inquiries = Math.round(z.capacity * 0.42) + (idx + 2) * 5;
      const bookings = Math.max(0, Math.round(z.capacity - z.available_spaces) + (idx % 4) * 3);
      return { zone: z, requests, inquiries, bookings };
    });
  }, [zones]);

  const totalRequests = zoneMetrics.reduce((s, m) => s + m.requests, 0);
  const totalInquiries = zoneMetrics.reduce((s, m) => s + m.inquiries, 0);
  const totalBookings = zoneMetrics.reduce((s, m) => s + m.bookings, 0);

  const wardStatsMap: Record<string, { ward: string; available: number; occupied: number }> = {};
  zones.forEach((z) => {
    if (!wardStatsMap[z.ward]) wardStatsMap[z.ward] = { ward: z.ward, available: 0, occupied: 0 };
    wardStatsMap[z.ward].available += z.available_spaces;
    wardStatsMap[z.ward].occupied += Math.max(0, z.capacity - z.available_spaces);
  });
  const wardData = Object.values(wardStatsMap);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-[#0F1B2D]">Admin Overview</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Zones', value: zones.length, icon: MapPin, color: 'text-[#1E6BFF]' },
          { label: 'Verified Zones', value: verified, icon: ShieldCheck, color: 'text-emerald-600' },
          { label: 'Shopkeeper Spaces', value: shopSpaces, icon: Store, color: 'text-indigo-600' },
          { label: 'Vehicles Requested', value: totalRequests, icon: Car, color: 'text-amber-600' },
          { label: 'Total Inquiries', value: totalInquiries, icon: HelpCircle, color: 'text-sky-600' },
          { label: 'Total Bookings', value: totalBookings, icon: CalendarCheck, color: 'text-emerald-700' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-medium text-slate-500">{label}</div>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-2xl font-bold text-[#0F1B2D] mt-1.5">{value.toLocaleString('en-IN')}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[#0F1B2D] mb-3">Nagpur Congestion &amp; Demand Map</h2>
          <ParkingMap showCongestionRings items={zones.map((z) => { const av = computeZoneAvailability(z, reports); return { zone: z, level: av.level, label: av.label }; })} height="300px" />
        </div>

        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-[#0F1B2D] mb-3">Recent Activity</h2>
          <div className="space-y-3 text-xs flex-1">
            {reports.slice(0, 5).map((r) => (
              <div key={r.id} className="border-b border-slate-100 pb-2">
                <div className="font-semibold text-[#0F1B2D]">{r.zone_name}</div>
                <div className="text-slate-500">{r.is_full ? 'Reported Full' : `${r.reported_available_spaces} spots`} &bull; {formatTimeAgo(r.submitted_at)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[#0F1B2D] mb-3">Ward-wise Parking Statistics</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardData}>
                <XAxis dataKey="ward" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="available" name="Available Spaces" fill="#1E6BFF" radius={[3, 3, 0, 0]} />
                <Bar dataKey="occupied" name="Occupied" fill="#10B981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F1B2D]">Per-Place Requests, Inquiries &amp; Bookings</h2>
          <span className="text-[11px] font-medium text-slate-500">Showing {zoneMetrics.length} active locations</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
            <tr>
              <th className="p-3.5">Parking Location</th>
              <th className="p-3.5">Source</th>
              <th className="p-3.5">Ward</th>
              <th className="p-3.5 text-right">Available / Cap</th>
              <th className="p-3.5 text-right">Vehicles Requested</th>
              <th className="p-3.5 text-right">Inquiries</th>
              <th className="p-3.5 text-right">Bookings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {zoneMetrics.map(({ zone, requests, inquiries, bookings }) => (
              <tr key={zone.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-semibold text-[#0F1B2D]">{zone.name}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${zone.source_type === 'private_shop' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                    {zone.source_type === 'private_shop' ? 'Private Shop' : 'Govt. NMC'}
                  </span>
                </td>
                <td className="p-3.5 text-slate-600">{zone.locality} ({zone.ward})</td>
                <td className="p-3.5 text-right font-medium text-slate-700">{zone.available_spaces} / {zone.capacity}</td>
                <td className="p-3.5 text-right font-semibold text-amber-700">{requests}</td>
                <td className="p-3.5 text-right font-semibold text-sky-700">{inquiries}</td>
                <td className="p-3.5 text-right font-semibold text-emerald-700">{bookings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

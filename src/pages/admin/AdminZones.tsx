import React, { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LegalStatus, ParkingZone } from '../../types';
import { formatPrice } from '../../lib/availability';

export const AdminZones: React.FC = () => {
  const { zones, updateZone } = useApp();
  const [tab, setTab] = useState<'all' | LegalStatus>('all');
  const [search, setSearch] = useState('');
  const [verifyTarget, setVerifyTarget] = useState<ParkingZone | null>(null);

  const filtered = zones.filter((z) => {
    const matchTab = tab === 'all' || z.legal_status === tab;
    const q = search.trim().toLowerCase();
    const matchQ = !q || z.name.toLowerCase().includes(q) || z.ward.toLowerCase().includes(q) || z.code.toLowerCase().includes(q);
    return matchTab && matchQ;
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#0F1B2D]">Parking Zones Management</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 bg-white border border-slate-200 p-1 rounded-lg text-xs font-semibold">
          {([
            ['all', 'All Zones'],
            ['verified', 'Verified'],
            ['pending', 'Pending'],
            ['rejected', 'Rejected'],
          ] as const).map(([key, lbl]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-md ${tab === key ? 'bg-[#1E6BFF] text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              placeholder="Search Zone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
          </div>
          <button
            onClick={() => window.location.assign('/shopkeeper')}
            className="bg-[#1E6BFF] hover:bg-[#1554D1] text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Zone
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
            <tr>
              <th className="p-3.5">Zone ID</th>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Source</th>
              <th className="p-3.5">Ward</th>
              <th className="p-3.5">Capacity</th>
              <th className="p-3.5">Visitor Rate</th>
              <th className="p-3.5">Legal Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((z) => (
              <tr key={z.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-mono text-slate-500">{z.code}</td>
                <td className="p-3.5 font-semibold text-[#0F1B2D]">{z.name}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    z.source_type === 'private_shop' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {z.source_type === 'private_shop' ? 'Private Shop' : 'Govt. NMC'}
                  </span>
                </td>
                <td className="p-3.5 text-slate-600">{z.locality} ({z.ward})</td>
                <td className="p-3.5 text-slate-700 font-medium">{z.capacity}</td>
                <td className="p-3.5 font-semibold text-[#1E6BFF]">{formatPrice(z.pricing.visitor)}</td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    z.legal_status === 'verified'
                      ? 'bg-emerald-50 text-emerald-700'
                      : z.legal_status === 'pending'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-red-50 text-red-700'
                  }`}>
                    {z.legal_status === 'verified' ? 'Verified' : z.legal_status === 'pending' ? 'Pending Verification' : 'Rejected'}
                  </span>
                </td>
                <td className="p-3.5">
                  {z.legal_status !== 'verified' ? (
                    <button
                      onClick={() => setVerifyTarget(z)}
                      className="bg-[#1E6BFF] hover:bg-[#1554D1] text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg"
                    >
                      + Verify Zone
                    </button>
                  ) : (
                    <button
                      onClick={() => updateZone(z.id, { legal_status: 'pending' })}
                      className="text-slate-500 hover:text-slate-800 text-[11px] font-semibold"
                    >
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Verify Parking Zone Modal matching frame 00:07 */}
      {verifyTarget && (
        <div className="fixed inset-0 bg-[#0F1B2D]/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F1B2D]">Verify Parking Zone</h2>
              <button onClick={() => setVerifyTarget(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Zone:</span>
                <span className="font-semibold text-[#0F1B2D]">{verifyTarget.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Source:</span>
                <span className="font-semibold text-[#0F1B2D]">{verifyTarget.source_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Visitor Rate:</span>
                <span className="font-semibold text-[#1E6BFF]">{formatPrice(verifyTarget.pricing.visitor)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setVerifyTarget(null)} className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg">
                Cancel
              </button>
              <button
                onClick={() => {
                  updateZone(verifyTarget.id, { legal_status: 'verified' });
                  setVerifyTarget(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E6BFF] hover:bg-[#1554D1] rounded-lg"
              >
                Confirm Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

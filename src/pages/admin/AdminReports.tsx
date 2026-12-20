import React from 'react';
import { Check, X, Flag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatTimeAgo } from '../../lib/availability';

export const AdminReports: React.FC = () => {
  const { reports, moderateReport } = useApp();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#0F1B2D]">Citizen Report Moderation</h1>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
            <tr>
              <th className="p-3.5">ID</th>
              <th className="p-3.5">Location</th>
              <th className="p-3.5">Submitted By</th>
              <th className="p-3.5">Availability</th>
              <th className="p-3.5">Time</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((r) => (
              <tr key={r.id}>
                <td className="p-3.5 font-mono text-slate-500">{r.id}</td>
                <td className="p-3.5 font-semibold text-[#0F1B2D]">{r.zone_name}</td>
                <td className="p-3.5 text-slate-600">{r.user_name}</td>
                <td className="p-3.5 font-medium text-slate-700">{r.is_full ? 'Full' : `${r.reported_available_spaces} spaces`}</td>
                <td className="p-3.5 text-slate-500">{formatTimeAgo(r.submitted_at)}</td>
                <td className="p-3.5 capitalize font-semibold text-slate-700">{r.status.replace('_', ' ')}</td>
                <td className="p-3.5 flex gap-1.5">
                  <button onClick={() => moderateReport(r.id, 'approved')} className="p-1.5 rounded bg-emerald-50 text-emerald-700" title="Approve"><Check className="w-3.5 h-3.5" /></button>
                  <button onClick={() => moderateReport(r.id, 'rejected')} className="p-1.5 rounded bg-red-50 text-red-700" title="Reject"><X className="w-3.5 h-3.5" /></button>
                  <button onClick={() => moderateReport(r.id, 'flagged')} className="p-1.5 rounded bg-amber-50 text-amber-700" title="Flag"><Flag className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

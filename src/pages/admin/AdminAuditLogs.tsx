import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatTimeAgo } from '../../lib/availability';

export const AdminAuditLogs: React.FC = () => {
  const { auditLogs } = useApp();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#0F1B2D]">Audit Logs</h1>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
            <tr>
              <th className="p-3.5">Time</th>
              <th className="p-3.5">Actor</th>
              <th className="p-3.5">Action</th>
              <th className="p-3.5">Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {auditLogs.map((l) => (
              <tr key={l.id}>
                <td className="p-3.5 text-slate-500">{formatTimeAgo(l.created_at)}</td>
                <td className="p-3.5 font-semibold text-[#0F1B2D]">{l.actor_name}</td>
                <td className="p-3.5 text-slate-700">{l.action}</td>
                <td className="p-3.5 font-mono text-slate-500">{l.entity_type}:{l.entity_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

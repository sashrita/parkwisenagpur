import React from 'react';
import { useApp } from '../../context/AppContext';
import { TIER_LABELS } from '../../lib/availability';

export const AdminUsers: React.FC = () => {
  const { users } = useApp();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#0F1B2D]">User Management</h1>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
            <tr>
              <th className="p-3.5">Full Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Pricing Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5 font-semibold text-[#0F1B2D]">{u.full_name}</td>
                <td className="p-3.5 text-slate-600">{u.email}</td>
                <td className="p-3.5 uppercase font-bold text-slate-700">{u.role}</td>
                <td className="p-3.5 text-[#1E6BFF] font-semibold">{TIER_LABELS[u.tier]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

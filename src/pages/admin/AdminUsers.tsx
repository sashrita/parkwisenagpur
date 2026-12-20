import React, { useMemo, useState } from 'react';
import { Phone, Mail, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const BASE_USERS = [
  { name: 'NMC Operations Officer', email: 'admin@parkwise.nagpur.gov.in', phone: '+91 712 256 7001', role: 'ADMIN' },
  { name: 'Rajesh Sharma (Shopkeeper)', email: 'sharma@electronics.in', phone: '+91 98230 11223', role: 'SHOPKEEPER' },
  { name: 'Meena Patel (Shopkeeper)', email: 'patel@medical.in', phone: '+91 98231 44556', role: 'SHOPKEEPER' },
  { name: 'Sanjay Gupta (Shopkeeper)', email: 'gupta@textiles.in', phone: '+91 94221 77889', role: 'SHOPKEEPER' },
  { name: 'Vikram Verma (Shopkeeper)', email: 'verma@hardware.in', phone: '+91 93730 55441', role: 'SHOPKEEPER' },
  { name: 'Aarav Kulkarni', email: 'aarav@example.in', phone: '+91 98901 23456', role: 'CITIZEN' },
  { name: 'Sneha Deshmukh', email: 'sneha@example.in', phone: '+91 97650 34567', role: 'CITIZEN' },
  { name: 'Rohan Joshi', email: 'rohan@example.in', phone: '+91 98500 45678', role: 'CITIZEN' },
  { name: 'Priya Borkar', email: 'priya@example.in', phone: '+91 99220 56789', role: 'CITIZEN' },
  { name: 'Aditya Nemade', email: 'aditya@example.in', phone: '+91 94230 67890', role: 'CITIZEN' },
  { name: 'Neha Choudhary', email: 'neha@example.in', phone: '+91 98810 78901', role: 'CITIZEN' },
  { name: 'Karan Meshram', email: 'karan@example.in', phone: '+91 97300 89012', role: 'CITIZEN' },
  { name: 'Pooja Waghmare', email: 'pooja@example.in', phone: '+91 98225 90123', role: 'CITIZEN' },
  { name: 'Aniket Gawande', email: 'aniket@example.in', phone: '+91 95520 01234', role: 'CITIZEN' },
];

export const AdminUsers: React.FC = () => {
  const { registeredUsers } = useAuth();
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'CITIZEN' | 'SHOPKEEPER' | 'ADMIN'>('ALL');

  const allUsers = useMemo(() => {
    const live = registeredUsers.map((u) => ({
      name: u.name,
      email: u.email,
      phone: u.phone || '+91 98230 00000',
      role: u.role.toUpperCase(),
    }));
    const merged = [...live, ...BASE_USERS];
    const seen = new Set<string>();
    return merged.filter((u) => {
      const k = `${u.email}-${u.role}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [registeredUsers]);

  const filtered = allUsers.filter((u) => (roleFilter === 'ALL' ? true : u.role === roleFilter));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F1B2D]">User Management</h1>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
            <Users className="w-3.5 h-3.5" /> Showing {filtered.length} registered users across Citizen &amp; Shopkeeper portals.
          </p>
        </div>
        <div className="flex gap-1 bg-white border border-slate-200 p-1 rounded-xl text-xs font-semibold">
          {(['ALL', 'CITIZEN', 'SHOPKEEPER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg transition ${roleFilter === r ? 'bg-[#1E6BFF] text-white' : 'text-slate-600'}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
            <tr>
              <th className="p-4">Full Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone Number</th>
              <th className="p-4">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => (
              <tr key={`${u.email}-${u.role}`} className="hover:bg-slate-50/70">
                <td className="p-4 font-semibold text-[#0F1B2D]">{u.name}</td>
                <td className="p-4 text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {u.email}</span>
                </td>
                <td className="p-4 text-slate-700 font-medium">
                  <span className="inline-flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#1E6BFF]" /> {u.phone}</span>
                </td>
                <td className="p-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    u.role === 'ADMIN' ? 'bg-slate-100 text-[#0F1B2D]' :
                    u.role === 'SHOPKEEPER' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-[#1E6BFF]'
                  }`}>
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

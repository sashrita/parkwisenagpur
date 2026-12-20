import React, { useState } from 'react';
import { CheckCircle2, XCircle, Trash2, Clock, MapPin, IndianRupee, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getParkingPhoto } from '../../lib/zoneImages';
import { ParkingZone } from '../../types';

export const AdminZones: React.FC = () => {
  const { zones, deleteZone } = useApp();
  const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const [reviewZone, setReviewZone] = useState<ParkingZone | null>(null);

  const pendingZones = zones.filter((z) => z.legal_status === 'pending' && !approvedIds.includes(z.id));
  const filtered = zones.filter((z) => {
    const status = approvedIds.includes(z.id) ? 'verified' : z.legal_status;
    return filter === 'all' ? true : status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-black">Parking Zones Management</h1>
        <div className="flex gap-1 bg-white border border-neutral-200 p-1 rounded-xl text-xs font-semibold">
          {(['all', 'verified', 'pending'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg capitalize ${filter === f ? 'bg-orange-500 text-white' : 'text-neutral-600'}`}>{f}</button>
          ))}
        </div>
      </div>

      {reviewZone && (
        <div className="bg-white border-2 border-orange-500 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 text-xs">
          <div className="md:col-span-4 rounded-xl overflow-hidden bg-neutral-200 h-44 md:h-auto">
            <img src={getParkingPhoto(reviewZone.id, 0)} alt={reviewZone.name} className="w-full h-full object-cover" />
          </div>
          <div className="md:col-span-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-bold text-black">{reviewZone.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200 uppercase">
                  {approvedIds.includes(reviewZone.id) ? 'verified' : reviewZone.legal_status}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div className="bg-neutral-50 rounded-lg p-2.5"><div className="text-[10px] text-neutral-500 flex items-center gap-1"><MapPin className="w-3 h-3 text-orange-500" /> Locality / Ward</div><div className="font-semibold text-black">{reviewZone.locality} ({reviewZone.ward})</div></div>
                <div className="bg-neutral-50 rounded-lg p-2.5"><div className="text-[10px] text-neutral-500">Capacity / Open</div><div className="font-semibold text-black">{reviewZone.available_spaces} / {reviewZone.capacity}</div></div>
                <div className="bg-neutral-50 rounded-lg p-2.5"><div className="text-[10px] text-neutral-500 flex items-center gap-1"><IndianRupee className="w-3 h-3 text-orange-500" /> Visitor Rate</div><div className="font-semibold text-black">₹{reviewZone.pricing.visitor}/hr</div></div>
                <div className="bg-neutral-50 rounded-lg p-2.5"><div className="text-[10px] text-neutral-500 flex items-center gap-1"><Clock className="w-3 h-3 text-orange-500" /> Timings</div><div className="font-semibold text-black">{reviewZone.operating_hours}</div></div>
                <div className="bg-neutral-50 rounded-lg p-2.5 col-span-2"><div className="text-[10px] text-neutral-500 flex items-center gap-1"><User className="w-3 h-3 text-orange-500" /> Requester / Owner</div><div className="font-semibold text-black">{reviewZone.source_name}</div></div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => { setApprovedIds((p) => [...p, reviewZone.id]); setReviewZone(null); }} className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Approve Zone
              </button>
              <button onClick={() => { deleteZone(reviewZone.id); setReviewZone(null); }} className="bg-black hover:bg-neutral-800 text-white font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5">
                <XCircle className="w-4 h-4" /> Reject &amp; Remove
              </button>
              <button onClick={() => setReviewZone(null)} className="border border-neutral-300 text-neutral-700 font-semibold px-4 py-2 rounded-xl">Close</button>
            </div>
          </div>
        </div>
      )}

      {pendingZones.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-3">
          <h2 className="text-sm font-bold text-black flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-orange-600" /> Pending Requests from Shopkeeper Portal ({pendingZones.length}) — Click to View Details &amp; Photo
          </h2>
          <div className="grid md:grid-cols-2 gap-3 text-xs">
            {pendingZones.map((z) => (
              <div key={z.id} onClick={() => setReviewZone(z)} className="bg-white border border-orange-200 hover:border-orange-500 rounded-xl p-3 flex items-center justify-between gap-3 cursor-pointer transition">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={getParkingPhoto(z.id, 0)} alt={z.name} className="w-12 h-12 rounded-lg object-cover shrink-0 bg-neutral-200" />
                  <div className="min-w-0">
                    <div className="font-bold text-black truncate">{z.name}</div>
                    <div className="text-neutral-600 truncate">{z.locality} ({z.ward}) &bull; {z.capacity} spots &bull; ₹{z.pricing.visitor}/hr</div>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-orange-600 shrink-0">Review &rarr;</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
            <tr>
              <th className="p-2.5 sm:p-3.5">Zone Name</th>
              <th className="p-2.5 sm:p-3.5">Source</th>
              <th className="p-2.5 sm:p-3.5">Ward</th>
              <th className="p-2.5 sm:p-3.5">Capacity</th>
              <th className="p-2.5 sm:p-3.5">Visitor Rate</th>
              <th className="p-2.5 sm:p-3.5">Status</th>
              <th className="p-2.5 sm:p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filtered.map((z) => {
              const status = approvedIds.includes(z.id) ? 'verified' : z.legal_status;
              return (
                <tr key={z.id} onClick={() => setReviewZone(z)} className="hover:bg-neutral-50 cursor-pointer">
                  <td className="p-2.5 sm:p-3.5 font-semibold text-black">{z.name}</td>
                  <td className="p-2.5 sm:p-3.5">{z.source_type === 'private_shop' ? 'Private Shop' : 'Govt. NMC'}</td>
                  <td className="p-2.5 sm:p-3.5">{z.locality} ({z.ward})</td>
                  <td className="p-2.5 sm:p-3.5">{z.available_spaces}/{z.capacity}</td>
                  <td className="p-2.5 sm:p-3.5 font-semibold">₹{z.pricing.visitor}/hr</td>
                  <td className="p-2.5 sm:p-3.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${status === 'verified' ? 'bg-orange-50 text-orange-700' : 'bg-neutral-100 text-neutral-700'}`}>{status}</span></td>
                  <td className="p-2.5 sm:p-3.5 text-right"><button onClick={(e) => { e.stopPropagation(); deleteZone(z.id); }} className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg"><Trash2 className="w-4 h-4" /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

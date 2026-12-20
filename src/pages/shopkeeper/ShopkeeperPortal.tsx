import React, { useState } from 'react';
import { Store, Layers, CheckCircle2, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { getParkingPhoto } from '../../lib/zoneImages';

export const ShopkeeperPortal: React.FC = () => {
  const { zones } = useApp();
  const { logout } = useAuth();
  const shopZones = zones.filter((z) => z.source_type === 'private_shop');

  const [selectedZone, setSelectedZone] = useState(shopZones[0]?.id || '');
  const [vehicleCount, setVehicleCount] = useState('10');
  const [durationHrs, setDurationHrs] = useState('4');
  const [groupName, setGroupName] = useState('');
  const [toast, setToast] = useState('');

  const handleMassBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const z = shopZones.find((item) => item.id === selectedZone);
    setToast(`Mass booking confirmed for ${vehicleCount} vehicles at ${z?.name || 'selected lot'} (${durationHrs} hrs).`);
    setGroupName('');
    setTimeout(() => setToast(''), 4000);
  };

  return (
    <div className="min-h-screen bg-[#EEF2F6] flex flex-col items-center">
      <div className="w-full max-w-lg min-h-screen bg-[#F5F7FA] shadow-sm flex flex-col">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-[#0F1B2D]">ParkWise</div>
              <div className="text-[10px] text-slate-500">Shopkeeper Portal</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-xs font-semibold text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </header>

        <main className="flex-1 p-4 space-y-5 pb-10">
          {toast && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> <span>{toast}</span>
            </div>
          )}

          {/* Mass Booking Card */}
          <form onSubmit={handleMassBooking} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-[#0F1B2D]">Mass / Bulk Booking</h2>
                <p className="text-[11px] text-slate-500">Reserve multiple slots for staff or events.</p>
              </div>
            </div>
            <div className="space-y-2.5 text-xs">
              <select value={selectedZone} onChange={(e) => setSelectedZone(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                {shopZones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <input required placeholder="Group / Event Name" value={groupName} onChange={(e) => setGroupName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              <div className="grid grid-cols-2 gap-2.5">
                <input type="number" min={2} max={100} placeholder="Vehicles" value={vehicleCount} onChange={(e) => setVehicleCount(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                <input type="number" min={1} max={24} placeholder="Hours" value={durationHrs} onChange={(e) => setDurationHrs(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-2.5">
                Confirm Bulk Booking
              </button>
            </div>
          </form>

          {/* Shop Parking Spaces with Photos */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#0F1B2D]">Your Registered Spaces</h2>
            {shopZones.map((z, idx) => (
              <div key={z.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="relative h-32 w-full bg-slate-200">
                  <img
                    src={getParkingPhoto(z.id, idx + 2)}
                    alt={z.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-sm">
                    {z.available_spaces}/{z.capacity} Open
                  </span>
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F1B2D]">{z.name}</h3>
                    <p className="text-xs text-slate-500">{z.locality} &bull; {z.ward}</p>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center text-xs bg-slate-50 rounded-xl p-2.5">
                    <div><div className="text-[10px] text-slate-500">Owner</div><div className="font-bold">₹{z.pricing.shop_owner}</div></div>
                    <div><div className="text-[10px] text-slate-500">Staff</div><div className="font-bold">₹{z.pricing.staff}</div></div>
                    <div><div className="text-[10px] text-slate-500">Regular</div><div className="font-bold">₹{z.pricing.regular_customer}</div></div>
                    <div><div className="text-[10px] text-slate-500">Visitor</div><div className="font-bold">₹{z.pricing.visitor}</div></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { MapPin, Clock, Navigation, CheckCircle2, HelpCircle, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeZoneAvailability } from '../../lib/availability';
import { getParkingPhoto } from '../../lib/zoneImages';

const NAGPUR_CENTER = { lat: 21.1458, lng: 79.0882 };

function calcDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const UserHome: React.FC = () => {
  const { zones, reports } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'government' | 'private_shop'>('all');
  const [toast, setToast] = useState('');

  const items = useMemo(() => {
    return zones
      .filter((z) => (filter === 'all' ? true : z.source_type === filter))
      .filter((z) => `${z.name} ${z.locality}`.toLowerCase().includes(search.toLowerCase()))
      .map((z) => ({
        zone: z,
        av: computeZoneAvailability(z, reports),
        distance: calcDistanceKm(NAGPUR_CENTER.lat, NAGPUR_CENTER.lng, z.latitude, z.longitude),
      }))
      .sort((a, b) => a.distance - b.distance);
  }, [zones, reports, search, filter]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className="text-lg font-bold text-[#0F1B2D]">Available Parking Near You</h1>
        <p className="text-xs text-slate-500">Sorted by distance with live timings, pricing &amp; photos.</p>
      </div>

      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> <span>{toast}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search locality or parking zone..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]"
          />
        </div>
        <div className="grid grid-cols-3 gap-1 bg-white border border-slate-200 p-1 rounded-xl text-xs font-semibold">
          {([['all', 'All Spaces'], ['government', 'Govt. NMC'], ['private_shop', 'Shopkeeper']] as const).map(
            ([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`py-1.5 rounded-lg transition text-center whitespace-nowrap ${
                  filter === key ? 'bg-[#1E6BFF] text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Single-column mobile-oriented cards */}
      <div className="space-y-4">
        {items.map(({ zone, av, distance }, idx) => (
          <div key={zone.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Real Parking Area Photo */}
            <div className="relative h-36 w-full bg-slate-200">
              <img
                src={getParkingPhoto(zone.id, idx)}
                alt={zone.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <span
                className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                  av.level === 'full' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {zone.available_spaces}/{zone.capacity} Open
              </span>
              <span className="absolute bottom-2.5 left-2.5 bg-black/65 backdrop-blur-sm text-white px-2.5 py-0.5 rounded-full text-[10px] font-medium">
                {zone.source_type === 'private_shop' ? 'Shopkeeper Space' : 'Govt. Authorized'}
              </span>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-[#0F1B2D]">{zone.name}</h2>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1E6BFF] shrink-0" />
                  <span>{zone.locality} &bull; {distance.toFixed(1)} km away</span>
                </p>
              </div>

              <div className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#1E6BFF]" />
                  <span>{zone.operating_hours}</span>
                </div>
                <div className="font-bold text-[#0F1B2D] text-sm">
                  ₹{zone.pricing.visitor}<span className="text-[11px] font-normal text-slate-500">/hr</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => notify(`Booking inquiry sent for ${zone.name}. You will get a confirmation shortly.`)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Inquiry
                </button>
                <button
                  disabled={zone.available_spaces <= 0}
                  onClick={() => notify(`Booking confirmed at ${zone.name} (₹${zone.pricing.visitor}/hr).`)}
                  className="bg-[#1E6BFF] hover:bg-[#1554D1] disabled:bg-slate-300 text-white text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" /> Confirm
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

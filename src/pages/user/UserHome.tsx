import React, { useMemo, useState } from 'react';
import {
  MapPin, Clock, Navigation, CheckCircle2, HelpCircle,
  Search, ArrowLeft, Car, Phone, ExternalLink, SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { computeZoneAvailability } from '../../lib/availability';
import { getParkingPhoto } from '../../lib/zoneImages';
import { ParkingZone } from '../../types';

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
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState<'all' | 'government' | 'private_shop'>('all');
  const [sortBy, setSortBy] = useState<'distance' | 'slots' | 'price_asc' | 'price_desc'>('distance');

  // Booking / Inquiry screen state (auto-fetched from login details)
  const [selectedZone, setSelectedZone] = useState<{ zone: ParkingZone; distance: number; idx: number } | null>(null);
  const [actionTab, setActionTab] = useState<'confirm' | 'inquiry'>('confirm');
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [vehicleNo, setVehicleNo] = useState('');
  const [vehicleCount, setVehicleCount] = useState('');
  const [durationHrs, setDurationHrs] = useState('');
  const [note, setNote] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');

  const items = useMemo(() => {
    const base = zones
      .filter((z) => (filter === 'all' ? true : z.source_type === filter))
      .filter((z) => `${z.name} ${z.locality}`.toLowerCase().includes(search.toLowerCase()))
      .map((z) => ({
        zone: z,
        av: computeZoneAvailability(z, reports),
        distance: calcDistanceKm(NAGPUR_CENTER.lat, NAGPUR_CENTER.lng, z.latitude, z.longitude),
      }));
    return base.sort((a, b) => {
      if (sortBy === 'slots') return b.zone.available_spaces - a.zone.available_spaces;
      if (sortBy === 'price_asc') return a.zone.pricing.visitor - b.zone.pricing.visitor;
      if (sortBy === 'price_desc') return b.zone.pricing.visitor - a.zone.pricing.visitor;
      return a.distance - b.distance;
    });
  }, [zones, reports, search, filter, sortBy]);

  const openSpace = (zone: ParkingZone, distance: number, idx: number, tab: 'confirm' | 'inquiry') => {
    setSelectedZone({ zone, distance, idx });
    setActionTab(tab);
    setFirstName(user?.firstName || '');
    setLastName(user?.lastName || '');
    setPhone(user?.phone || '');
    setSubmittedMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedZone) {
    const { zone, distance, idx } = selectedZone;
    const vCount = 1;
    const hrs = Math.max(0, Number(durationHrs) || 0);
    const estCost = vCount * hrs * zone.pricing.visitor;
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${zone.latitude},${zone.longitude}`;

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (actionTab === 'confirm') {
        setSubmittedMsg(`Booking Confirmed at ${zone.name} for ${vCount} vehicle(s) × ${hrs} hr(s) = ₹${estCost}.`);
      } else {
        setSubmittedMsg(`Inquiry sent for ${zone.name}. We will contact ${firstName} on ${phone}.`);
      }
    };

    return (
      <div className="p-4 space-y-4">
        <button onClick={() => setSelectedZone(null)} className="text-xs font-semibold text-slate-600 hover:text-black flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Available Spaces
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="relative h-40 w-full bg-slate-200">
            <img src={getParkingPhoto(zone.id, idx)} alt={zone.name} className="w-full h-full object-cover" />
            <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500 text-white shadow-sm">
              {zone.available_spaces}/{zone.capacity} Open
            </span>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <h1 className="text-base font-bold text-black">{zone.name}</h1>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                {zone.locality} &bull; {distance.toFixed(1)} km away
              </p>
            </div>
            <div className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                <Clock className="w-3.5 h-3.5 text-orange-600" /> {zone.operating_hours}
              </div>
              <div className="font-bold text-black">₹{zone.pricing.visitor}/hr per vehicle</div>
            </div>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="w-full border border-orange-500 text-orange-600 hover:bg-blue-50 text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" /> Get Location Directions <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button type="button" onClick={() => { setActionTab('confirm'); setSubmittedMsg(''); }} className={`py-2 rounded-lg transition ${actionTab === 'confirm' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600'}`}>Booking</button>
            <button type="button" onClick={() => { setActionTab('inquiry'); setSubmittedMsg(''); }} className={`py-2 rounded-lg transition ${actionTab === 'inquiry' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600'}`}>Send Inquiry</button>
          </div>

          {submittedMsg ? (
            <div className="space-y-3">
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs font-medium flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> <span>{submittedMsg}</span>
              </div>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="w-full bg-orange-500 hover:bg-[#1554D1] text-white text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" /> Open Directions in Google Maps
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                <input required value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Contact Number</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Enter contact number" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1"><Car className="w-3.5 h-3.5" /> Vehicle Number (CAPITAL)</label>
                <input required value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())} placeholder="e.g. MH31AB1234" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 uppercase tracking-wider font-semibold" />
              </div>

              {actionTab === 'confirm' ? (
                <>
                  <div className="grid grid-cols-1">
                    <input required type="number" min={1} max={24} value={durationHrs} onChange={(e) => setDurationHrs(e.target.value)} placeholder="Duration (Hours)" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-slate-600">
                      {vCount > 0 && hrs > 0 ? `${vCount} vehicle(s) × ${hrs} hr(s) × ₹${zone.pricing.visitor}` : 'Enter vehicles & duration to calculate'}
                    </span>
                    <span className="text-sm font-bold text-black">₹{estCost}</span>
                  </div>
                </>
              ) : (
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ask about availability, monthly pass, or SUV space..." className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              )}

              <button type="submit" className="w-full bg-orange-500 hover:bg-[#1554D1] text-white font-semibold py-2.5 rounded-xl transition">
                {actionTab === 'confirm' ? `Booking${estCost > 0 ? ` (₹${estCost})` : ''}` : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className="text-lg font-bold text-black">Available Parking Near You</h1>
        <p className="text-xs text-slate-500">Tap any space to inquire, confirm booking &amp; get directions.</p>
      </div>

      {/* Search alongside Filter Icon */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search locality or parking zone..." className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]" />
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`p-2.5 rounded-xl border transition shrink-0 ${showFilters ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-slate-700 border-slate-200'}`}
            title="Filter & Sort"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {showFilters && (
          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 text-xs shadow-sm">
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg font-semibold">
              {([['all', 'All'], ['government', 'Govt.'], ['private_shop', 'Shopkeeper']] as const).map(([key, label]) => (
                <button key={key} onClick={() => setFilter(key)} className={`py-1 rounded-md ${filter === key ? 'bg-orange-500 text-white' : 'text-slate-600'}`}>{label}</button>
              ))}
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <option value="distance">Sort: Nearest Distance</option>
              <option value="slots">Sort: Most Available Slots</option>
              <option value="price_asc">Sort: Price Low to High</option>
              <option value="price_desc">Sort: Price High to Low</option>
            </select>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {items.map(({ zone, av, distance }, idx) => (
          <div key={zone.id} onClick={() => openSpace(zone, distance, idx, 'confirm')} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm cursor-pointer hover:border-orange-500 transition">
            <div className="relative h-36 w-full bg-slate-200">
              <img src={getParkingPhoto(zone.id, idx)} alt={zone.name} className="w-full h-full object-cover" loading="lazy" />
              <span className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${av.level === 'full' ? 'bg-red-600 text-white' : 'bg-orange-500 text-white'}`}>
                {zone.available_spaces}/{zone.capacity} Open
              </span>
              <span className="absolute bottom-2.5 left-2.5 bg-black/65 backdrop-blur-sm text-white px-2.5 py-0.5 rounded-full text-[10px] font-medium">
                {zone.source_type === 'private_shop' ? 'Shopkeeper Space' : 'Govt. Authorized'}
              </span>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-black">{zone.name}</h2>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5 text-orange-600" /> {zone.locality} &bull; {distance.toFixed(1)} km away</p>
              </div>
              <div className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-slate-700 font-medium"><Clock className="w-3.5 h-3.5 text-orange-600" /> {zone.operating_hours}</div>
                <div className="font-bold text-black text-sm">₹{zone.pricing.visitor}<span className="text-[11px] font-normal text-slate-500">/hr</span></div>
              </div>
              <div className="grid grid-cols-2 gap-2.5" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => openSpace(zone, distance, idx, 'inquiry')} className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5"><HelpCircle className="w-3.5 h-3.5" /> Inquiry</button>
                <button onClick={() => openSpace(zone, distance, idx, 'confirm')} className="bg-orange-500 hover:bg-[#1554D1] text-white text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5"><Navigation className="w-3.5 h-3.5" /> Booking</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

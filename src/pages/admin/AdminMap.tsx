import React, { useState } from 'react';
import { Plus, Flag, Trash2, CheckCircle2, MapPin, Clock, IndianRupee } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeZoneAvailability } from '../../lib/availability';
import { ParkingMap } from '../../components/ParkingMap';
import { ParkingSourceType, ParkingZone } from '../../types';

type MapMode = 'view' | 'add' | 'report';

export const AdminMap: React.FC = () => {
  const { zones, reports, addZone, deleteZone, submitReport } = useApp();
  const [mode, setMode] = useState<MapMode>('view');
  const [picked, setPicked] = useState<[number, number] | null>(null);
  const [selectedSpot, setSelectedSpot] = useState<ParkingZone | null>(zones[0] || null);
  const [feedback, setFeedback] = useState('');

  const [name, setName] = useState('');
  const [locality, setLocality] = useState('');
  const [ward, setWard] = useState('');
  const [capacity, setCapacity] = useState('');
  const [sourceType, setSourceType] = useState<ParkingSourceType>('government');

  const [reportZoneId, setReportZoneId] = useState(zones[0]?.id || '');
  const [reportSpaces, setReportSpaces] = useState('');
  const [reportNote, setReportNote] = useState('');

  const flash = (msg: string) => { setFeedback(msg); setTimeout(() => setFeedback(''), 3500); };

  const handleAddSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addZone({
      name: name.trim(),
      locality: locality || 'Sitabuldi',
      ward: ward || 'Ward 18',
      latitude: picked?.[0] ?? 21.1458,
      longitude: picked?.[1] ?? 79.0882,
      source_type: sourceType,
      vehicle_type: 'both',
      capacity: Number(capacity) || 20,
      available_spaces: Number(capacity) || 20,
      confidence_pct: 90,
      operating_hours: '06:00 - 23:00',
      pricing: { shop_owner: 0, staff: 5, regular_customer: 10, visitor: 25 },
      legal_status: 'verified',
      source_name: sourceType === 'government' ? 'NMC Admin Map' : 'Shopkeeper Registration',
    });
    setName(''); setLocality(''); setWard(''); setCapacity(''); setPicked(null); setMode('view');
    flash('New parking spot added to the map.');
  };

  const handleReportSpot = (e: React.FormEvent) => {
    e.preventDefault();
    const z = zones.find((item) => item.id === reportZoneId);
    if (!z) return;
    const spaces = Math.max(0, Number(reportSpaces) || 0);
    submitReport({
      parking_zone_id: z.id, zone_name: z.name,
      latitude: picked?.[0] ?? z.latitude, longitude: picked?.[1] ?? z.longitude,
      vehicle_type: 'four_wheeler',
      availability_band: spaces === 0 ? 'full' : spaces < 10 ? 'few' : 'plenty',
      reported_available_spaces: spaces, is_full: spaces === 0,
      notes: reportNote.trim() || 'Admin field report via Map Management',
    });
    setReportSpaces(''); setReportNote(''); setPicked(null); setMode('view');
    flash(`Status report submitted for ${z.name}.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0F1B2D]">City Map Management</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode(mode === 'add' ? 'view' : 'add')} className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${mode === 'add' ? 'bg-[#1E6BFF] text-white border-[#1E6BFF]' : 'bg-white text-slate-700 border-slate-200'}`}>
            <Plus className="w-3.5 h-3.5" /> Add New Spot
          </button>
          <button onClick={() => setMode(mode === 'report' ? 'view' : 'report')} className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${mode === 'report' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-700 border-slate-200'}`}>
            <Flag className="w-3.5 h-3.5" /> Report Spot
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {feedback}</div>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <ParkingMap showCongestionRings items={zones.map((z) => { const av = computeZoneAvailability(z, reports); return { zone: z, level: av.level, label: `${av.label} (${z.legal_status})` }; })} height="440px" pickedCoords={picked} onPickCoords={(lat, lng) => setPicked([lat, lng])} />
          </div>

          {/* Complete Overview Details of Selected Spot */}
          {selectedSpot && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-xs space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F1B2D]">{selectedSpot.name} — Complete Overview</h2>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${selectedSpot.legal_status === 'verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{selectedSpot.legal_status}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-[10px] text-slate-500">Locality / Ward</div><div className="font-semibold">{selectedSpot.locality} ({selectedSpot.ward})</div></div>
                <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-[10px] text-slate-500">Availability</div><div className="font-semibold text-emerald-700">{selectedSpot.available_spaces} / {selectedSpot.capacity} open</div></div>
                <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-[10px] text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Timings</div><div className="font-semibold">{selectedSpot.operating_hours}</div></div>
                <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-[10px] text-slate-500 flex items-center gap-1"><IndianRupee className="w-3 h-3" /> Visitor Rate</div><div className="font-semibold">₹{selectedSpot.pricing.visitor}/hr</div></div>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> Coordinates: {selectedSpot.latitude.toFixed(4)}, {selectedSpot.longitude.toFixed(4)} &bull; Source: {selectedSpot.source_name}</div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          {mode === 'add' && (
            <form onSubmit={handleAddSpot} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#0F1B2D]">Add New Parking Spot</h2>
              <input required placeholder="Spot Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Locality" value={locality} onChange={(e) => setLocality(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2" />
                <input required placeholder="Ward No." value={ward} onChange={(e) => setWard(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input required type="number" min={1} placeholder="Capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2" />
                <select value={sourceType} onChange={(e) => setSourceType(e.target.value as ParkingSourceType)} className="border border-slate-200 rounded-lg px-2 py-2">
                  <option value="government">Govt. Authorized</option>
                  <option value="private_shop">Private Shop</option>
                </select>
              </div>
              <button className="w-full bg-[#1E6BFF] text-white font-semibold py-2 rounded-lg">Save Spot</button>
            </form>
          )}

          {mode === 'report' && (
            <form onSubmit={handleReportSpot} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#0F1B2D]">Report Spot Availability</h2>
              <select value={reportZoneId} onChange={(e) => setReportZoneId(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2">
                {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <input required type="number" min={0} placeholder="Available Spaces" value={reportSpaces} onChange={(e) => setReportSpaces(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
              <textarea rows={2} placeholder="Notes / issue details" value={reportNote} onChange={(e) => setReportNote(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
              <button className="w-full bg-amber-500 text-white font-semibold py-2 rounded-lg">Submit Report</button>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F1B2D]">Active Map Spots ({zones.length})</h2>
            <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 text-xs">
              {zones.map((z) => (
                <div
                  key={z.id}
                  onClick={() => setSelectedSpot(z)}
                  className={`py-2.5 px-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition ${selectedSpot?.id === z.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F1B2D] truncate">{z.name}</div>
                    <div className="text-[11px] text-slate-500">{z.locality} &bull; {z.available_spaces}/{z.capacity} open</div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteZone(z.id); flash(`Removed ${z.name} from map.`); }} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 shrink-0" title="Remove / Revoke Spot">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

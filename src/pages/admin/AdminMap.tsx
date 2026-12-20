import React, { useState } from 'react';
import { Plus, Flag, Trash2, CheckCircle2, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeZoneAvailability } from '../../lib/availability';
import { ParkingMap } from '../../components/ParkingMap';
import { ParkingSourceType } from '../../types';

type MapMode = 'view' | 'add' | 'report';

export const AdminMap: React.FC = () => {
  const { zones, reports, addZone, deleteZone, submitReport } = useApp();
  const [mode, setMode] = useState<MapMode>('view');
  const [picked, setPicked] = useState<[number, number] | null>(null);
  const [feedback, setFeedback] = useState('');
  const [name, setName] = useState('');
  const [locality, setLocality] = useState('Sitabuldi');
  const [ward, setWard] = useState('Ward 18');
  const [capacity, setCapacity] = useState('30');
  const [sourceType, setSourceType] = useState<ParkingSourceType>('government');
  const [reportZoneId, setReportZoneId] = useState(zones[0]?.id || '');
  const [reportSpaces, setReportSpaces] = useState('10');
  const [reportNote, setReportNote] = useState('');

  const flash = (msg: string) => { setFeedback(msg); setTimeout(() => setFeedback(''), 3500); };

  const handleAddSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addZone({
      name: name.trim(), locality, ward,
      latitude: picked?.[0] ?? 21.1458, longitude: picked?.[1] ?? 79.0882,
      source_type: sourceType, vehicle_type: 'both',
      capacity: Number(capacity) || 20, available_spaces: Number(capacity) || 20,
      confidence_pct: 90, operating_hours: '06:00 - 23:00',
      pricing: { shop_owner: 0, staff: 5, regular_customer: 10, visitor: 25 },
      legal_status: 'verified',
      source_name: sourceType === 'government' ? 'NMC Admin Map' : 'Shopkeeper Registration',
    });
    setName(''); setPicked(null); setMode('view');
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
    setReportNote(''); setPicked(null); setMode('view');
    flash(`Status report submitted for ${z.name}.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0F1B2D]">City Map Management</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode(mode === 'add' ? 'view' : 'add')} className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition ${mode === 'add' ? 'bg-[#1E6BFF] text-white border-[#1E6BFF]' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
            <Plus className="w-3.5 h-3.5" /> Add New Spot
          </button>
          <button onClick={() => setMode(mode === 'report' ? 'view' : 'report')} className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition ${mode === 'report' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
            <Flag className="w-3.5 h-3.5" /> Report Spot
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {feedback}
        </div>
      )}

      {(mode === 'add' || mode === 'report') && (
        <div className="bg-blue-50 border border-blue-200 text-[#0F1B2D] px-4 py-2 rounded-xl text-xs flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#1E6BFF]" />
          {picked ? `Selected coordinates: ${picked[0]}, ${picked[1]}` : 'Click anywhere on the map below to pin the exact spot coordinates.'}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <ParkingMap showCongestionRings items={zones.map((z) => { const av = computeZoneAvailability(z, reports); return { zone: z, level: av.level, label: `${av.label} (${z.legal_status})` }; })} height="500px" pickedCoords={picked} onPickCoords={(lat, lng) => setPicked([lat, lng])} />
        </div>

        <div className="lg:col-span-4 space-y-4">
          {mode === 'add' && (
            <form onSubmit={handleAddSpot} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#0F1B2D]">Add New Parking Spot</h2>
              <input required placeholder="Spot Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Locality" value={locality} onChange={(e) => setLocality(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2" />
                <input placeholder="Ward" value={ward} onChange={(e) => setWard(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min={1} placeholder="Capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2" />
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
              <input type="number" min={0} placeholder="Available Spaces" value={reportSpaces} onChange={(e) => setReportSpaces(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
              <textarea rows={2} placeholder="Notes / issue details" value={reportNote} onChange={(e) => setReportNote(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
              <button className="w-full bg-amber-500 text-white font-semibold py-2 rounded-lg">Submit Report</button>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F1B2D]">Active Map Spots ({zones.length})</h2>
            <div className="max-h-[410px] overflow-y-auto divide-y divide-slate-100 text-xs">
              {zones.map((z) => (
                <div key={z.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F1B2D] truncate">{z.name}</div>
                    <div className="text-[11px] text-slate-500">{z.locality} &bull; {z.available_spaces}/{z.capacity} open</div>
                  </div>
                  <button onClick={() => { deleteZone(z.id); flash(`Removed ${z.name} from map.`); }} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 shrink-0" title="Remove / Revoke Spot">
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

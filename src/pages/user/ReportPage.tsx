import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { MapPin, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ParkingMap } from '../../components/ParkingMap';

const BANDS = [
  { key: 'empty', label: 'Empty', spaces: 40 },
  { key: 'plenty', label: 'Plenty of Spots', spaces: 25 },
  { key: 'medium', label: 'Medium / Few Spots', spaces: 8 },
  { key: 'few', label: 'Very Few Spots', spaces: 2 },
  { key: 'full', label: 'Full', spaces: 0 },
] as const;

export const ReportPage: React.FC = () => {
  const { zones, submitReport } = useApp();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [zoneId, setZoneId] = useState(params.get('zoneId') || zones[0]?.id || '');
  const [vehicleType, setVehicleType] = useState<'two_wheeler' | 'four_wheeler' | 'other'>('four_wheeler');
  const [bandIdx, setBandIdx] = useState(2);
  const [isFull, setIsFull] = useState(false);
  const [notes, setNotes] = useState('');
  const [picked, setPicked] = useState<[number, number] | null>(null);
  const [done, setDone] = useState(false);

  const zone = zones.find((z) => z.id === zoneId) ?? zones[0];
  const band = isFull ? BANDS[4] : BANDS[bandIdx];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zone) return;
    submitReport({
      parking_zone_id: zone.id,
      zone_name: zone.name,
      latitude: picked?.[0] ?? zone.latitude,
      longitude: picked?.[1] ?? zone.longitude,
      vehicle_type: vehicleType,
      availability_band: band.key,
      reported_available_spaces: band.spaces,
      is_full: isFull || band.key === 'full',
      notes: notes.trim() || undefined,
    });
    setDone(true);
    setTimeout(() => navigate('/app'), 1100);
  };

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-base font-bold text-[#0F1B2D]">Report Parking Availability</h1>

      {done && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4" /> Report submitted! Redirecting to map...
        </div>
      )}

      <div className="relative rounded-xl overflow-hidden border border-slate-200">
        <ParkingMap
          items={zone ? [{ zone, level: isFull ? 'full' : 'limited', label: zone.name }] : []}
          height="170px"
          pickedCoords={picked}
          onPickCoords={(lat, lng) => setPicked([lat, lng])}
        />
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 bg-white px-3 py-1 rounded-full shadow text-[11px] font-semibold text-emerald-700 flex items-center gap-1 border border-slate-200">
          <MapPin className="w-3.5 h-3.5" /> Adjust Location
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Parking Facility</label>
          <select
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-slate-50"
          >
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({z.source_type === 'private_shop' ? 'Shop' : 'Govt'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Type</label>
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value as any)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-slate-50"
          >
            <option value="four_wheeler">4-Wheeler</option>
            <option value="two_wheeler">2-Wheeler</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700">Estimated Availability</span>
            <span className="font-semibold text-[#1E6BFF]">{band.label}</span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            value={isFull ? 4 : bandIdx}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBandIdx(v);
              setIsFull(v === 4);
            }}
            className="w-full accent-[#1E6BFF]"
          />
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-sm font-medium text-slate-700">Is the parking full?</span>
          <button
            type="button"
            onClick={() => setIsFull(!isFull)}
            className={`w-12 h-6 rounded-full transition flex items-center px-1 ${
              isFull ? 'bg-[#1E6BFF] justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-white shadow" />
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Optional Note</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional Note"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-[#1E6BFF] hover:bg-[#1554D1] text-white font-semibold py-3 rounded-xl text-sm shadow-sm transition"
        >
          Submit Report
        </button>
      </form>
    </div>
  );
};

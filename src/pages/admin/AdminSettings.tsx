import React, { useState } from 'react';
import { Save, CheckCircle2, Bell, Clock } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [operatingWindow, setOperatingWindow] = useState('06:00 - 23:00');
  const [staleThresholdMins, setStaleThresholdMins] = useState('60');
  const [autoFlagThreshold, setAutoFlagThreshold] = useState('3');
  const [allowShopkeeperSelfReg, setAllowShopkeeperSelfReg] = useState(true);
  const [requireManualVerification, setRequireManualVerification] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [congestionAlerts, setCongestionAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      'parkwise_admin_ops_settings',
      JSON.stringify({
        operatingWindow, staleThresholdMins, autoFlagThreshold,
        allowShopkeeperSelfReg, requireManualVerification, emailAlerts, congestionAlerts,
      })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F1B2D]">Platform Settings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure operational hours, report freshness, verification rules, and alert preferences.
          </p>
        </div>
        <button type="submit" className="bg-[#1E6BFF] hover:bg-[#1554D1] text-white text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-1.5 shadow-sm transition">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Settings saved successfully.
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-[#0F1B2D] flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#1E6BFF]" /> Operations &amp; Data Freshness
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default Operating Hours</label>
            <input value={operatingWindow} onChange={(e) => setOperatingWindow(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Stale Report Threshold (mins)</label>
            <input type="number" min={5} value={staleThresholdMins} onChange={(e) => setStaleThresholdMins(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Auto-Flag Conflict Count</label>
            <input type="number" min={1} value={autoFlagThreshold} onChange={(e) => setAutoFlagThreshold(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-[#0F1B2D] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#1E6BFF]" /> Verification &amp; Alert Preferences
        </h2>
        {[
          { label: 'Allow Shopkeeper Self-Registration', desc: 'Let shop owners register parking space directly from the Shopkeeper Portal.', val: allowShopkeeperSelfReg, set: setAllowShopkeeperSelfReg },
          { label: 'Require Manual Municipal Verification', desc: 'New spots stay Pending until approved by an admin officer.', val: requireManualVerification, set: setRequireManualVerification },
          { label: 'Email Digest Alerts', desc: 'Send daily summary of inquiries, bookings, and pending reports.', val: emailAlerts, set: setEmailAlerts },
          { label: 'High Congestion Push Alerts', desc: 'Notify operators when any ward crosses 90% parking occupancy.', val: congestionAlerts, set: setCongestionAlerts },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
            <div>
              <div className="text-xs font-semibold text-[#0F1B2D]">{item.label}</div>
              <div className="text-[11px] text-slate-500">{item.desc}</div>
            </div>
            <button type="button" onClick={() => item.set(!item.val)} className={`w-11 h-6 shrink-0 rounded-full transition flex items-center px-1 ${item.val ? 'bg-[#1E6BFF] justify-end' : 'bg-slate-300 justify-start'}`}>
              <span className="w-4 h-4 rounded-full bg-white shadow" />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
};

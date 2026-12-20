import React, { useState } from 'react';
import { Save, CheckCircle2, Globe, Sliders, Bell } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [siteTitle, setSiteTitle] = useState('ParkWise Nagpur');
  const [supportEmail, setSupportEmail] = useState('support@parkwise.nagpur.gov.in');
  const [helpline, setHelpline] = useState('1800-233-4567');
  const [announcement, setAnnouncement] = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const [hours, setHours] = useState('06:00 - 23:00');
  const [staleMins, setStaleMins] = useState('60');
  const [autoFlag, setAutoFlag] = useState('3');
  const [allowShopReg, setAllowShopReg] = useState(true);
  const [manualVerify, setManualVerify] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-black">Platform Settings</h1>
          <p className="text-xs text-neutral-500">Configure general website settings, operational hours, and verification rules.</p>
        </div>
        <button onClick={handleSave} className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>

      {saved && (
        <div className="bg-orange-50 border border-orange-200 text-orange-800 px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Settings saved successfully.
        </div>
      )}

      {/* General Website Settings */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-black flex items-center gap-2"><Globe className="w-4 h-4 text-orange-500" /> General Website Settings</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Website Title</label>
            <input value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Support Email</label>
            <input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">24x7 Helpline Number</label>
            <input value={helpline} onChange={(e) => setHelpline(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
        </div>
        <div className="text-xs">
          <label className="block font-semibold text-neutral-700 mb-1">Public Announcement Banner</label>
          <input value={announcement} onChange={(e) => setAnnouncement(e.target.value)} placeholder="Optional banner shown on Citizen & Shopkeeper portals..." className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs">
          <div>
            <div className="font-semibold text-black">Maintenance Mode</div>
            <div className="text-neutral-500">Temporarily disable public bookings while performing updates.</div>
          </div>
          <button onClick={() => setMaintenanceMode(!maintenanceMode)} className={`w-11 h-6 rounded-full transition relative ${maintenanceMode ? 'bg-orange-500' : 'bg-neutral-300'}`}>
            <span className={`w-4 h-4 bg-white rounded-full absolute top-1 transition ${maintenanceMode ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </div>

      {/* Operations */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-black flex items-center gap-2"><Sliders className="w-4 h-4 text-orange-500" /> Operations &amp; Data Freshness</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Default Operating Hours</label>
            <input value={hours} onChange={(e) => setHours(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Stale Report Threshold (mins)</label>
            <input value={staleMins} onChange={(e) => setStaleMins(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Auto-Flag Conflict Count</label>
            <input value={autoFlag} onChange={(e) => setAutoFlag(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
        </div>
      </div>

      {/* Verification */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-4 text-xs">
        <h2 className="text-sm font-bold text-black flex items-center gap-2"><Bell className="w-4 h-4 text-orange-500" /> Verification &amp; Alert Preferences</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-black">Allow Shopkeeper Self-Registration</div>
            <div className="text-neutral-500">Let shop owners register parking space directly from the Shopkeeper Portal.</div>
          </div>
          <button onClick={() => setAllowShopReg(!allowShopReg)} className={`w-11 h-6 rounded-full transition relative ${allowShopReg ? 'bg-orange-500' : 'bg-neutral-300'}`}>
            <span className={`w-4 h-4 bg-white rounded-full absolute top-1 transition ${allowShopReg ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
          <div>
            <div className="font-semibold text-black">Require Manual Municipal Verification</div>
            <div className="text-neutral-500">New spots stay Pending until approved by an admin officer.</div>
          </div>
          <button onClick={() => setManualVerify(!manualVerify)} className={`w-11 h-6 rounded-full transition relative ${manualVerify ? 'bg-orange-500' : 'bg-neutral-300'}`}>
            <span className={`w-4 h-4 bg-white rounded-full absolute top-1 transition ${manualVerify ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

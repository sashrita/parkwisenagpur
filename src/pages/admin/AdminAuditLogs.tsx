import React from 'react';
import { FileText } from 'lucide-react';

const AUDIT_LOGS = [
  { time: '2 mins ago', actor: 'Shopkeeper One', action: 'Registered private shop parking ONE SPACE (Z-119)', entity: 'parking_zone:Z-119' },
  { time: '8 mins ago', actor: 'NMC Operations Officer', action: 'Approved parking zone Sitabuldi Multilevel Parking (Z-101)', entity: 'parking_zone:Z-101' },
  { time: '14 mins ago', actor: 'Citizen One', action: 'Completed single booking at Cotton Market Main Gate (2 hrs)', entity: 'booking:BK-8841' },
  { time: '21 mins ago', actor: 'NMC Operations Officer', action: 'Removed unverified zone zone-1797760961487', entity: 'parking_zone:1797760961487' },
  { time: '35 mins ago', actor: 'Rajesh Sharma (Shopkeeper)', action: 'Updated flexible pricing tiers for Sharma Electronics Courtyard', entity: 'parking_zone:Z-102' },
  { time: '48 mins ago', actor: 'Sneha Deshmukh', action: 'Submitted availability report (7 spaces open) for Dharampeth Main Road', entity: 'report:R-302' },
  { time: '1 hr ago', actor: 'NMC Operations Officer', action: 'Set legal status of Z-105 to pending verification', entity: 'parking_zone:Z-105' },
  { time: '1 hr ago', actor: 'Meena Patel (Shopkeeper)', action: 'Submitted mass booking (8 slots × 6 hrs) at Sadar Residency Road Bay', entity: 'booking:BK-8835' },
  { time: '2 hrs ago', actor: 'Sanjay Gupta (Shopkeeper)', action: 'Uploaded 3 new parking area photos for Gupta Textiles Side Alley', entity: 'parking_zone:Z-106' },
  { time: '2 hrs ago', actor: 'Rohan Joshi', action: 'Renewed monthly parking pass (1 vehicle) at Sitabuldi Multilevel Parking', entity: 'pass:MP-219' },
  { time: '3 hrs ago', actor: 'NMC Operations Officer', action: 'Exported Ward-wise demand & revenue analytics CSV', entity: 'analytics:export' },
  { time: '3 hrs ago', actor: 'Vikram Verma (Shopkeeper)', action: 'Registered private shop parking demo 20-12 (Z-119)', entity: 'parking_zone:Z-119' },
  { time: '4 hrs ago', actor: 'Priya Borkar', action: 'Sent booking inquiry for SUV space at Patel Medical Rear Lot', entity: 'inquiry:INQ-512' },
  { time: '5 hrs ago', actor: 'NMC Operations Officer', action: 'Synced OpenStreetMap GIS boundaries for Ward 12 & Ward 18', entity: 'gis:osm-sync' },
  { time: '6 hrs ago', actor: 'Aditya Nemade', action: 'Cancelled booking BK-8812 prior to check-in', entity: 'booking:BK-8812' },
  { time: '8 hrs ago', actor: 'NMC Operations Officer', action: 'Verified Bharat Maps base layer connection', entity: 'data_source:bharatmap' },
  { time: '12 hrs ago', actor: 'Karan Meshram', action: 'Registered new Citizen account via Portal Sign Up', entity: 'user:karan@example.in' },
  { time: '1 day ago', actor: 'NMC Operations Officer', action: 'Completed daily audit check across 10 active Nagpur zones', entity: 'system:daily-audit' },
];

export const AdminAuditLogs: React.FC = () => (
  <div className="space-y-5">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold text-black flex items-center gap-2">
          <FileText className="w-5 h-5 text-orange-500" /> Audit Logs
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">Showing {AUDIT_LOGS.length} recorded administrative, booking, and verification events.</p>
      </div>
    </div>

    <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-xs">
        <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
          <tr>
            <th className="p-2.5 sm:p-3.5">Time</th>
            <th className="p-2.5 sm:p-3.5">Actor</th>
            <th className="p-2.5 sm:p-3.5">Action</th>
            <th className="p-2.5 sm:p-3.5">Entity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {AUDIT_LOGS.map((log, i) => (
            <tr key={i} className="hover:bg-neutral-50">
              <td className="p-2.5 sm:p-3.5 text-neutral-500 whitespace-nowrap">{log.time}</td>
              <td className="p-2.5 sm:p-3.5 font-semibold text-black whitespace-nowrap">{log.actor}</td>
              <td className="p-2.5 sm:p-3.5 text-neutral-700">{log.action}</td>
              <td className="p-2.5 sm:p-3.5 font-mono text-[11px] text-orange-600 whitespace-nowrap">{log.entity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

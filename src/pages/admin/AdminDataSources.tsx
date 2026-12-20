import React from 'react';
import { Database, ExternalLink, CheckCircle2 } from 'lucide-react';

const SOURCES = [
  {
    name: 'Nagpur Municipal Corporation (NMC)',
    url: 'https://www.nmcnagpur.gov.in',
    type: 'Official Govt. Portal',
    desc: 'Authorized municipal parking lots, ward boundaries, and civic notifications.',
    status: 'Connected',
  },
  {
    name: 'Open Government Data Platform (data.gov.in)',
    url: 'https://data.gov.in',
    type: 'National Open Data',
    desc: 'Smart City urban mobility datasets, vehicle density, and public infrastructure feeds.',
    status: 'Connected',
  },
  {
    name: 'Bharat Maps (bharatmap.gov.in)',
    url: 'https://bharatmap.gov.in',
    type: 'NIC Geospatial Service',
    desc: 'Multi-layer government GIS base maps and administrative ward overlays.',
    status: 'Connected',
  },
  {
    name: 'OpenStreetMap (OSM)',
    url: 'https://www.openstreetmap.org',
    type: 'Open GIS Tiles & POIs',
    desc: 'Live street map tiles, road networks, parking POIs, and distance routing.',
    status: 'Active',
  },
];

export const AdminDataSources: React.FC = () => {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F1B2D]">Data Sources &amp; Integrations</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Official municipal, geospatial, and open-data sources powering ParkWise Nagpur.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SOURCES.map((s) => (
          <div key={s.name} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1E6BFF] flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F1B2D]">{s.name}</h2>
                  <p className="text-[11px] text-slate-500">{s.type}</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {s.status}
              </span>
            </div>
            <p className="text-xs text-slate-600">{s.desc}</p>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E6BFF] hover:underline"
            >
              {s.url} <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

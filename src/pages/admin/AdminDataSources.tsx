import React, { useState } from 'react';
import { Plus, ExternalLink, Database } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminDataSources: React.FC = () => {
  const { dataSources, addDataSource } = useApp();
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [show, setShow] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    addDataSource({
      name: name.trim(),
      badge: 'Pending',
      dataset_type: 'External Reference',
      publisher: 'Partner',
      source_url: url.trim(),
      licence: 'Verify terms before redistribution',
      verification_status: 'pending',
      description: 'Newly registered external source.',
    });
    setName(''); setUrl(''); setShow(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#0F1B2D]">Data Sources &amp; Integrations</h1>
        <button
          onClick={() => setShow(!show)}
          className="bg-[#1E6BFF] hover:bg-[#1554D1] text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Register New Data Source
        </button>
      </div>

      {show && (
        <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3 text-xs">
          <input required placeholder="Source Name" value={name} onChange={(e) => setName(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]" />
          <input required placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]" />
          <button className="bg-[#1E6BFF] text-white font-semibold px-4 py-2 rounded-lg">Save Source</button>
        </form>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {dataSources.map((ds) => (
          <div key={ds.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1E6BFF] flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  ds.verification_status === 'verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                }`}>
                  {ds.badge}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-sm text-[#0F1B2D]">{ds.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{ds.description}</p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Imported: {ds.import_date}</span>
              <a href={ds.source_url} target="_blank" rel="noreferrer" className="text-[#1E6BFF] font-semibold inline-flex items-center gap-0.5">
                Open <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

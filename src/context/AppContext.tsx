import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLog,
  DataSource,
  FlexiblePricing,
  LegalStatus,
  ParkingReport,
  ParkingZone,
  ReportStatus,
  UserProfile,
  UserTier,
} from '../types';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_DATA_SOURCES,
  INITIAL_REPORTS,
  INITIAL_USERS,
  INITIAL_ZONES,
} from '../data/seedData';

const STORAGE_KEY = 'parkwise_nagpur_v2_state';

interface AppContextType {
  zones: ParkingZone[];
  reports: ParkingReport[];
  dataSources: DataSource[];
  users: UserProfile[];
  auditLogs: AuditLog[];
  activeTier: UserTier;
  setActiveTier: (tier: UserTier) => void;
  addZone: (zone: Omit<ParkingZone, 'id' | 'code' | 'created_at' | 'updated_at'>) => void;
  updateZone: (id: string, patch: Partial<ParkingZone>) => void;
  updateZonePricing: (id: string, pricing: FlexiblePricing) => void;
  deleteZone: (id: string) => void;
  submitReport: (report: Omit<ParkingReport, 'id' | 'submitted_at' | 'status' | 'user_id' | 'user_name'>) => void;
  moderateReport: (id: string, status: ReportStatus) => void;
  addDataSource: (ds: Omit<DataSource, 'id' | 'import_date' | 'last_synced'>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = loadState();
  const [zones, setZones] = useState<ParkingZone[]>(saved?.zones ?? INITIAL_ZONES);
  const [reports, setReports] = useState<ParkingReport[]>(saved?.reports ?? INITIAL_REPORTS);
  const [dataSources, setDataSources] = useState<DataSource[]>(saved?.dataSources ?? INITIAL_DATA_SOURCES);
  const [users, setUsers] = useState<UserProfile[]>(saved?.users ?? INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(saved?.auditLogs ?? INITIAL_AUDIT_LOGS);
  const [activeTier, setActiveTier] = useState<UserTier>(saved?.activeTier ?? 'visitor');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ zones, reports, dataSources, users, auditLogs, activeTier })
      );
    } catch {}
  }, [zones, reports, dataSources, users, auditLogs, activeTier]);

  const appendLog = (actor_name: string, action: string, entity_type: string, entity_id: string) => {
    setAuditLogs((prev) => [
      { id: `log-${Date.now()}`, actor_name, action, entity_type, entity_id, created_at: new Date().toISOString() },
      ...prev,
    ]);
  };

  const addZone: AppContextType['addZone'] = (zone) => {
    const now = new Date().toISOString();
    const code = `Z-${110 + zones.length}`;
    const newZone: ParkingZone = {
      ...zone,
      id: `zone-${Date.now()}`,
      code,
      created_at: now,
      updated_at: now,
    };
    setZones((prev) => [newZone, ...prev]);
    appendLog(
      zone.source_type === 'private_shop' ? `${zone.shop_name || 'Shopkeeper'}` : 'NMC Admin',
      `Registered ${zone.source_type === 'private_shop' ? 'private shop parking' : 'municipal zone'} ${newZone.name} (${code})`,
      'parking_zone',
      code
    );
  };

  const updateZone = (id: string, patch: Partial<ParkingZone>) => {
    setZones((prev) =>
      prev.map((z) => (z.id === id ? { ...z, ...patch, updated_at: new Date().toISOString() } : z))
    );
    const target = zones.find((z) => z.id === id);
    if (patch.legal_status) {
      appendLog('NMC Operations Officer', `Set legal status of ${target?.code || id} to ${patch.legal_status}`, 'parking_zone', target?.code || id);
    }
  };

  const updateZonePricing = (id: string, pricing: FlexiblePricing) => {
    setZones((prev) =>
      prev.map((z) => (z.id === id ? { ...z, pricing, updated_at: new Date().toISOString() } : z))
    );
    const target = zones.find((z) => z.id === id);
    appendLog(target?.shop_name || 'Shopkeeper', `Updated 4-tier flexible pricing for ${target?.name || id}`, 'parking_zone', target?.code || id);
  };

  const deleteZone = (id: string) => {
    setZones((prev) => prev.filter((z) => z.id !== id));
    appendLog('NMC Operations Officer', `Removed zone ${id}`, 'parking_zone', id);
  };

  const submitReport: AppContextType['submitReport'] = (input) => {
    const newRep: ParkingReport = {
      ...input,
      id: `rep-${Date.now().toString().slice(-4)}`,
      user_id: 'u-cit-1',
      user_name: 'Aarav Kulkarni',
      status: 'pending_review',
      submitted_at: new Date().toISOString(),
    };
    setReports((prev) => [newRep, ...prev]);
    setZones((prev) =>
      prev.map((z) =>
        z.id === input.parking_zone_id
          ? { ...z, available_spaces: input.is_full ? 0 : input.reported_available_spaces, updated_at: new Date().toISOString() }
          : z
      )
    );
    appendLog('Aarav Kulkarni', `Submitted availability report for ${input.zone_name}`, 'parking_report', newRep.id);
  };

  const moderateReport = (id: string, status: ReportStatus) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    appendLog('NMC Operations Officer', `Moderated report ${id} as ${status}`, 'parking_report', id);
  };

  const addDataSource: AppContextType['addDataSource'] = (ds) => {
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    setDataSources((prev) => [{ ...ds, id: `ds-${Date.now()}`, import_date: today, last_synced: today }, ...prev]);
    appendLog('NMC Operations Officer', `Registered data source ${ds.name}`, 'data_source', ds.name);
  };

  const resetDemoData = () => {
    setZones(INITIAL_ZONES);
    setReports(INITIAL_REPORTS);
    setDataSources(INITIAL_DATA_SOURCES);
    setUsers(INITIAL_USERS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setActiveTier('visitor');
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AppContext.Provider
      value={{
        zones,
        reports,
        dataSources,
        users,
        auditLogs,
        activeTier,
        setActiveTier,
        addZone,
        updateZone,
        updateZonePricing,
        deleteZone,
        submitReport,
        moderateReport,
        addDataSource,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};

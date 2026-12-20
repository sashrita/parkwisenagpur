import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { PortalGuard } from './components/PortalGuard';
import { LandingPage } from './pages/LandingPage';
import { PortalAuthPage } from './pages/PortalAuthPage';
import { UserLayout } from './pages/user/UserLayout';
import { UserHome } from './pages/user/UserHome';
import { ShopkeeperPortal } from './pages/shopkeeper/ShopkeeperPortal';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminZones } from './pages/admin/AdminZones';
import { AdminMap } from './pages/admin/AdminMap';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminDataSources } from './pages/admin/AdminDataSources';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth/:role" element={<PortalAuthPage />} />

            {/* Citizen Domain - isolated (no Report Status) */}
            <Route path="/app" element={<PortalGuard allowedRole="citizen"><UserLayout /></PortalGuard>}>
              <Route index element={<UserHome />} />
            </Route>

            {/* Shopkeeper Domain - isolated */}
            <Route path="/shopkeeper" element={<PortalGuard allowedRole="shopkeeper"><ShopkeeperPortal /></PortalGuard>} />

            {/* Municipal Admin Domain - isolated (Reports merged into Demand Analytics) */}
            <Route path="/admin" element={<PortalGuard allowedRole="admin"><AdminLayout /></PortalGuard>}>
              <Route index element={<AdminOverview />} />
              <Route path="zones" element={<AdminZones />} />
              <Route path="map" element={<AdminMap />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="data-sources" element={<AdminDataSources />} />
              <Route path="audit-logs" element={<AdminAuditLogs />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}

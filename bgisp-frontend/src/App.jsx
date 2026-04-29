// src/App.jsx 
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Middleware Imports
import { RequireAuth } from './middleware/RequireAuth';
import { RequireAdmin } from './middleware/RequireAdmin';
import { RequireMod } from './middleware/RequireMod';
import { RequireFocalPoint } from './middleware/RequireFocalPoint';
import { RequireRoles } from './middleware/RequireRoles';

// Pages Import
import UnauthorizedPage from './pages/UnauthorizedPage';

{/* Home Import */ }
import HomeMasterLayout from './pages/home/layouts/HomeMasterLayout';
import HomePage from './pages/home/HomePage';

{/* Auth Import */ }
import AuthMasterLayout from './pages/auth/layouts/AuthMasterLayout';
import { LoginPage, RegisterPage, LogoutPage, ForgetPasswordPage, NewPasswordPage } from './pages/auth';

{/* Admin Import */ }
import AdminMasterLayout from './pages/admin/layouts/AdminMasterLayout';
import {
  DashboardPage, Dashboard, RegistrationByAdmin, UserControlPage, MapLayerList, EntryOrganization, EntryTechnicalCommittee,
  EntryExecutiveCommittee, EntryFocalPerson, EntryGallery, EntryMetadata, EntryDataViewer,
} from "./pages/admin";

{/* Geoportal Map Import */ }
import MapMasterLayout from './pages/geoportal_map/layouts/MapMasterLayout';
import GeoPortalMapView from './pages/geoportal_map/GeoPortalMapView';

{/* BGISP Import */ }
import NavbarPagesMaster from "./pages/bgisp/layouts/BgispMasterPage";
import Organization from "./pages/bgisp/Organization";
import OrganizationViewDetails from './pages/bgisp/OrganizationViewDetails';
import OrganizationDataTab from './pages/bgisp/OrganizationDataTab';
import OrganizationMetaTab from './pages/bgisp/OrganizationMetaTab';
import OrganizationMapTab from './pages/bgisp/OrganizationMapTab';
import OrganizationServiceTab from './pages/bgisp/OrganizationServiceTab';

import TechCommittees from "./pages/bgisp/TechnicalCommittee";
import ExecCommittees from "./pages/bgisp/ExecutiveCommittee";
import SubCommittee from './pages/bgisp/SubCommittee';

import FocalPoint from "./pages/bgisp/FocalPoint";
import Gallery from "./pages/bgisp/Gallery";
import Metadata from "./pages/bgisp/Metadata";
import MetadataDetails from "./pages/bgisp/MetadataDetails";
import DataViewer from './pages/bgisp/DataViewer';
import DataViewerDownload from './pages/bgisp/DataViewerDownload';
import TimeSeriesAnalysis from './pages/bgisp/TimeSeriesAnalysis';

{/* Geocode Map Import */ }
import GeocodeMasterLayout from "./pages/geocode_map/layouts/GeocodeMapMasterLayout";
import GeocodeManagement from "./pages/geocode_map/GeocodeMapPage";

{/* Geocode Management Import */ }
import GeoCorrectionMasterlayout from "./pages/geocode_management/layouts/GeoManagementMasterLayout";
import GeocodeCorrection from "./pages/geocode_management/GeocodeCorrection";
import GeocodeAddNew from "./pages/geocode_management/GeocodeAddNew";
import GeocodeReports from "./pages/geocode_management/GeocodeReports";
import GeocodeManagementHome from "./pages/geocode_management/GeoManagementHome";

import { NotificationProvider } from './components/NotificationProvider';
import SessionManager from './components/SessionManager';
import { LanguageProvider } from './contexts/LanguageContext';

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
        <SessionManager />
        <NotificationProvider>
          <Routes>
            {/* Default redirect to /home */}
            <Route path="/" element={<Navigate to="/home" replace />} />

            <Route path="/dashboard_new" element={<Dashboard />} />

            {/* ========== PUBLIC ROUTES (No Authentication Required) ========== */}
            
            {/* Home Routes */}
            <Route path="/" element={<HomeMasterLayout />}>
              <Route path="home" element={<HomePage />} />
            </Route>

            {/* Auth Routes */}
            <Route path="/" element={<AuthMasterLayout />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="forget-password" element={<ForgetPasswordPage />} />
              <Route path="new-password/:uid/:token" element={<NewPasswordPage />} />
              <Route path="logout" element={<LogoutPage />} />
            </Route>

            {/* Public Geoportal Map */}
            <Route path="/" element={<MapMasterLayout />}>
              <Route path="geoportal-map" element={<GeoPortalMapView />} />
            </Route>

            {/* Public BGISP Routes */}
            <Route path="/" element={<NavbarPagesMaster />}>
              <Route path="organization" element={<Organization />} />
              <Route path="organization/:id" element={<OrganizationViewDetails />} />
              <Route path="organization/:id/data" element={<OrganizationDataTab />} />
              <Route path="organization/:id/metadata" element={<OrganizationMetaTab />} />
              <Route path="organization/:id/map" element={<OrganizationMapTab />} />
              <Route path="organization/:id/service" element={<OrganizationServiceTab />} />
              
              <Route path="technical-committee" element={<TechCommittees />} />
              <Route path="executive-committee" element={<ExecCommittees />} />
              <Route path="sub-committees" element={<SubCommittee />} />
              <Route path="focal-point" element={<FocalPoint />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="metadata" element={<Metadata />} />
              <Route path="metadata/:id" element={<MetadataDetails />} />
              <Route path="data-viewer" element={<DataViewer />} />
              <Route path="data-viewer/download/:id" element={<DataViewerDownload />} />
              <Route path="time-series-analysis" element={<TimeSeriesAnalysis />} />
            </Route>

            {/* Unauthorized Page */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* ========== PROTECTED ROUTES (Role-Based) ========== */}

            {/* Admin Only Routes - Requires 'admin' role */}
            <Route path="/" element={<AdminMasterLayout />}>
              <Route path="dashboard" element={
                 <RequireRoles roles={['admin', 'mod', 'fp']}>
                  <DashboardPage />
                </RequireRoles>
              } />
              <Route path="registration_by_admin" element={
                <RequireRoles roles={['admin']}>
                  <RegistrationByAdmin />
                </RequireRoles>
              } />
              <Route path="user_control" element={
                <RequireRoles roles={['admin']}>
                  <UserControlPage />
                </RequireRoles>
              } />
              <Route path="map_layer_list" element={
                <RequireRoles roles={['admin']}>
                  <MapLayerList />
                </RequireRoles>
              } />
            </Route>
            
            <Route path="/" element={<AdminMasterLayout />}>
              <Route path="entry-organization" element={
                <RequireRoles roles={['admin']}>
                  <EntryOrganization />
                </RequireRoles>
              } />
              <Route path="entry-technical-committee" element={
                <RequireRoles roles={['admin']}>
                  <EntryTechnicalCommittee />
                </RequireRoles>
              } />
              <Route path="entry-executive-committee" element={
                <RequireRoles roles={['admin']}>
                  <EntryExecutiveCommittee />
                </RequireRoles>
              } />
            </Route>
            
            <Route path="/" element={<AdminMasterLayout />}>
              <Route path="entry-focal-person" element={
                <RequireRoles roles={['admin', 'mod', 'fp']}>
                  <EntryFocalPerson />
                </RequireRoles>
              } />
              <Route path="entry-gallery" element={
                <RequireRoles roles={['admin']}>
                  <EntryGallery />
                </RequireRoles>
              } />
              
            </Route>

            {/* Moderator Routes - Requires 'admin' or 'mod' role */}
            <Route path="/" element={<AdminMasterLayout />}>
              <Route path="entry-metadata" element={
                <RequireRoles roles={['admin', 'mod']}>
                  <EntryMetadata />
                </RequireRoles>
              } />
            </Route>

            {/* Focal Point Routes - Requires 'admin', 'mod', or 'fp' role */}
            <Route path="/" element={<AdminMasterLayout />}>
              <Route path="entry-data-viewer" element={
                <RequireRoles roles={['admin', 'mod', 'fp']}>
                  <EntryDataViewer />
                </RequireRoles>
              } />
            </Route>


            {/* Protected BGISP Routes - Requires authentication */}
            {/* <Route path="/" element={<NavbarPagesMaster />}>
              <Route path="data-viewer" element={
                <RequireAuth>
                  <DataViewer />
                </RequireAuth>
              } />
            </Route> */}

            {/* Geocode Routes with Role-Based Access */}
            <Route path="/" element={<GeocodeMasterLayout />}>
              <Route path="geocode-management" element={
                <RequireAdmin>
                  <GeocodeManagement />
                </RequireAdmin>
              } />
            </Route>

            <Route path="/" element={<GeoCorrectionMasterlayout />}>
              <Route path="geocode-home" element={
                <RequireAdmin>
                  <GeocodeManagementHome />
                </RequireAdmin>
              } />
              <Route path="geocode-add-new" element={
                <RequireAdmin>
                  <GeocodeAddNew />
                </RequireAdmin>
              } />
              <Route path="geocode-correction" element={
                <RequireAdmin>
                  <GeocodeCorrection />
                </RequireAdmin>
              } />
              <Route path="geocode-reports" element={
                <RequireAdmin>
                  <GeocodeReports />
                </RequireAdmin>
              } />
            </Route>

            {/* Catch all - 404 redirect to home */}
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
import React from 'react';
import { Outlet } from 'react-router-dom';
// import { AdminNavbar, AdminSidebar, AdminFooter } from './index.js';

import AdminNavbar from '../../../pages/admin/layouts/AdminNavbar';
import AdminSidebar from '../../../pages/admin/layouts/AdminSidebar';
import AdminFooter from '../../../pages/admin/layouts/AdminFooter';

// Custom CSS, Plugins
import '../../../styles/admin.css';

export default function AdminMasterLayout() {
  return (
    <div className="content">
      <AdminNavbar />
      <div className="d-flex w-100" style={{ minHeight: 'calc(100vh - 56px)' }}>
        {/* Sidebar with fixed width */}
        <div style={{ width: '17rem' }}>
          <AdminSidebar />
        </div>

        {/* Main content grows to fill remaining space */}
        <main className="flex-grow-1" style={{ padding: '50px 20px 20px 20px' }}>
          <Outlet />
        </main>
      </div>
      {/* <AdminFooter /> */}
    </div>
  );
}
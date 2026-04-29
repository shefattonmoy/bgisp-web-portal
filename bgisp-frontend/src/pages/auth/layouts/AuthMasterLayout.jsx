import React from 'react';
import { Outlet } from 'react-router-dom';

import AuthNavbar from './AuthNavbar.jsx';
import AuthFooter from './AuthFooter.jsx';

export default function AuthMasterLayout() {
  return (
    <div className="admin-layout">
      <AuthNavbar />
      <div className="flex">
        <main className="d-flex justify-content-center align-items-center" style={{ minHeight: 'calc(100vh - 56px)' }}>
          <Outlet /> {/* This renders the child routes */}
        </main>
      </div>
      <AuthFooter />
    </div>
  );
}
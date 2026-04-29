import React from 'react';
import { Outlet } from 'react-router-dom';

export default function HomeMasterLayout() {
  return (
    <div className="admin-layout">
     
      <div className="flex">
        <main className="flex-1">
          <Outlet /> {/* This renders the child routes */}
        </main>
      </div>
     
    </div>
  );
}
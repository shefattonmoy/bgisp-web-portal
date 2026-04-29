import React from 'react';
import { Outlet } from 'react-router-dom';

import GeoCorrectionHeader from './GeoManagementHeader';
import GeoCorrectionFooter from './GeoManagementFooter';
import ProtectedRoute from '../../../components/ProtectedRoute';


export default function GeoCorrectionMasterLayout() {

  return (
    <div className="wrapper">
      {/* <GeoCorrectionHeader /> */}

      <main className="content-wrapper" id="content_wrapper">
        <ProtectedRoute>
          <Outlet /> {/* Child routes */}
        </ProtectedRoute>
      </main>

      {/* <GeoCorrectionFooter /> */}
    </div>
  );
}
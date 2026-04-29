import React from 'react';
import { Outlet } from 'react-router-dom';

import GeocodeNavbar from './GeocodeMapNavbar';
import MapSidebar from './GeocodeMapSidebar';
import MapFooter from './MapFooter';
import ProtectedRoute from '../../../components/ProtectedRoute';


export default function MapMasterLayout() {

  return (
    <div className="wrapper">
      <GeocodeNavbar />
      <MapSidebar />
      
      <main className="content-wrapper" id="content_wrapper">
        <ProtectedRoute> 
          <Outlet /> {/* Child routes */}
        </ProtectedRoute>
      </main>
      
      {/* <MapFooter /> */}
    </div>
  );
}
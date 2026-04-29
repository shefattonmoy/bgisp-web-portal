import React from 'react';
import { Outlet } from 'react-router-dom';

import MapNavbar from './MapNavbar';
import MapSidebar from './MapSidebar';
import MapFooter from './MapFooter';

// Custom CSS, Plugins
import '../../../styles/map_view.css';

export default function MapMasterLayout() {

  return (
    <div className="wrapper">
      <MapNavbar />
      <MapSidebar />
      
      <main className="content-wrapper" id="content_wrapper">
        <Outlet /> {/* Child routes */}
      </main>
      
      {/* <MapFooter /> */}
    </div>
  );
}
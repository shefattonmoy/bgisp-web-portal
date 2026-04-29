import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Map from '@arcgis/core/WebMap';
import MapView from '@arcgis/core/views/MapView';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import Legend from '@arcgis/core/widgets/Legend';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';

import SearchIcon from '../../assets/images/map_icon/search_icon.png';
import FullExtendIcon from '../../assets/images/map_icon/full_extend.png';
import MapLayerIcon from '../../assets/images/map_icon/map_layers_icon.png';
import ScreenshotIcon from '../../assets/images/map_icon/screenshot_icon.png';
import RefreshIcon from '../../assets/images/map_icon/refresh.png';
import MapLegendIcon from '../../assets/images/map_icon/map_legend_3.png';

const MapViewComponent = () => {
  useEffect(() => {
    document.title = 'Geoportal Map';
  }, []);

  const mapViewRef = useRef(null);
  const mapView = useRef(null);
  const legendWidget = useRef(null);
  const legendContainerRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [isLegendVisible, setIsLegendVisible] = useState(true);
  const [isMapLayerVisible, setIsMapLayerVisible] = useState(false);
  const graphicsLayer = useRef(null);


  useEffect(() => {
    if (mapViewRef.current) {
      // Initialize the map
      const map = new Map({
        basemap: "topo-vector"
      });

      // Create graphics layer for GeoJSON features
      graphicsLayer.current = new GraphicsLayer();
      map.add(graphicsLayer.current);

      // Create division layer
      const divisionLayer = new FeatureLayer({
        url: "https://www.arcgisbd.com/server/rest/services/BBS009/geo_division_boundary_aam/FeatureServer/369",
        title: "Division Boundary",
        outFields: ["*"],
        visible: true,
        popupTemplate: {
          title: "Division Boundary",
          content: [
            {
              type: "fields",
              fieldInfos: [
                {
                  fieldName: "division_name",
                  label: "Division Name"
                },
                {
                  fieldName: "division_code", 
                  label: "Division Code"
                }
              ]
            }
          ]
        },
      });

      // Add division layer to the map
      map.add(divisionLayer);

      // Initialize the map view
      mapView.current = new MapView({
        container: mapViewRef.current,
        map: map,
        center: [90.5837, 23.6836],
        popup: {
          defaultPopupTemplateEnabled: true,
          collapseEnabled: false
        },
        ui: {
          components: ["zoom"],
        }
      });

      // Wait for map to load
      mapView.current.when(() => {
        setMapLoaded(true);
        console.log('Map and View are ready');
        
        mapView.current.zoom = 5;
        
        setTimeout(() => {
          mapView.current.goTo({
            center: [90.5837, 23.9836],
            zoom: 7
          }, {
            duration: 2000,
            easing: "ease-out",
            speedFactor: 0.6
          });
        }, 300);

        // Create a container for the legend with Apex-style design
        const legendContainer = document.createElement('div');
        legendContainer.className = 'esri-widget legend-container apex-legend';
        legendContainer.style.cssText = `
          position: absolute;
          bottom: 50px;
          left: 40px;
          max-width: 280px;
          max-height: 380px;
          overflow-y: auto;
          overflow-x: hidden;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          padding: 12px 15px;
          border-radius: 10px;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
          border: 1px solid rgba(19, 83, 163, 0.2);
          z-index: 1000;
          opacity: 1;
          transform: translateY(0);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          font-family: 'Segoe UI', 'Roboto', 'Arial', sans-serif;
        `;
        
        // Add the legend container to the map view
        mapView.current.container.appendChild(legendContainer);
        legendContainerRef.current = legendContainer;

        // Create the legend widget with custom styling
        legendWidget.current = new Legend({
          view: mapView.current,
          container: legendContainer,
          style: {
            type: 'classic'
          }
        });

        // Wait for legend to load and apply custom styles
        legendWidget.current.when(() => {
          // Apply custom styles to the legend elements
          setTimeout(() => {
            applyLegendStyles();
          }, 500);
        });

      }).catch(error => {
        console.error('Error loading map:', error);
        setMapLoaded(true);
      });

      // Function to apply custom legend styles
      const applyLegendStyles = () => {
        const legendContainer = legendContainerRef.current;
        if (!legendContainer) return;

        // Remove default ArcGIS legend header
        const defaultHeaders = legendContainer.querySelectorAll('.esri-legend__service-label');
        defaultHeaders.forEach(header => {
          header.style.display = 'none';
        });

        // Create custom header
        const customHeader = document.createElement('div');
        customHeader.className = 'apex-legend-header';
        customHeader.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h3 style="margin: 0; font-size: 14px; font-weight: 600; color: #1353A3;">
              <i class="fas fa-layer-group" style="margin-right: 8px;"></i>Map Legend
            </h3>
          </div>
        `;

        // Insert custom header at the beginning
        if (legendContainer.firstChild) {
          legendContainer.insertBefore(customHeader, legendContainer.firstChild);
        }

        // Style legend items
        const legendItems = legendContainer.querySelectorAll('.esri-legend__layer-cell');
        legendItems.forEach(item => {
          item.style.padding = '6px 0';
          item.style.borderBottom = '1px solid rgba(0, 0, 0, 0.05)';
        });

        // Style legend symbols
        const symbols = legendContainer.querySelectorAll('.esri-legend__symbol');
        symbols.forEach(symbol => {
          symbol.style.marginRight = '10px';
          symbol.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
        });

        // Style legend labels
        const labels = legendContainer.querySelectorAll('.esri-legend__layer-label');
        labels.forEach(label => {
          label.style.fontSize = '12px';
          label.style.fontWeight = '500';
          label.style.color = '#333';
        });

        // Style color patches for better visibility
        const colorPatches = legendContainer.querySelectorAll('div[class*="esri-legend__patch"]');
        colorPatches.forEach(patch => {
          patch.style.borderRadius = '4px';
          patch.style.boxShadow = 'inset 0 0 0 1px rgba(0, 0, 0, 0.1)';
        });

        // Add layer type indicators
        const layerRows = legendContainer.querySelectorAll('.esri-legend__layer-row');
        layerRows.forEach((row, index) => {
          const layerTypeSpan = document.createElement('span');
          layerTypeSpan.className = 'layer-type-indicator';
          layerTypeSpan.style.cssText = `
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 8px;
            background-color: ${getLayerColor(index)};
          `;
          
          const layerLabel = row.querySelector('.esri-legend__layer-label');
          if (layerLabel) {
            layerLabel.insertBefore(layerTypeSpan, layerLabel.firstChild);
          }
        });
      };

      // Helper function for layer colors
      const getLayerColor = (index) => {
        const colors = [
          '#1353A3', // Primary blue
          '#2E8B57', // Sea green
          '#D9534F', // Coral red
          '#FFA500', // Orange
          '#6F42C1', // Purple
          '#20B2AA', // Light sea green
          '#FF6347', // Tomato
          '#4682B4'  // Steel blue
        ];
        return colors[index % colors.length];
      };

      // Handle layer load errors
      divisionLayer.when(() => {
        console.log('Division layer loaded successfully');
      }).catch(error => {
        console.error('Error loading division layer:', error);
      });

      // Clean up
      return () => {
        if (mapView.current) {
          mapView.current.destroy();
          mapView.current = null;
        }
        if (legendContainerRef.current) {
          legendContainerRef.current.remove();
        }
      };
    }
  }, []);

  // Effect to update legend visibility with animation
  useEffect(() => {
    if (legendContainerRef.current) {
      const legendContainer = legendContainerRef.current;
      
      if (isLegendVisible) {
        // Show legend with smooth animation
        legendContainer.style.display = 'block';
        
        // Trigger reflow
        legendContainer.offsetHeight;
        
        // Animate in
        setTimeout(() => {
          legendContainer.style.opacity = '1';
          legendContainer.style.transform = 'translateY(0) scale(1)';
        }, 10);
        
      } else {
        // Hide legend with smooth animation
        legendContainer.style.opacity = '0';
        legendContainer.style.transform = 'translateY(20px) scale(0.95)';
        
        // Hide after animation completes
        setTimeout(() => {
          legendContainer.style.display = 'none';
        }, 400);
      }
    }
  }, [isLegendVisible]);

  // Function to change basemap
  const changeBasemap = (basemapType) => {
    if (mapView.current) {
      mapView.current.map.basemap = basemapType;
    }
    setIsMapLayerVisible(false);
  };

  // Full extent map function with smooth animation
  const fullExtentMap = (e) => {
    e.preventDefault();
    if (mapView.current) {
      mapView.current.goTo({
        center: [90.5837, 23.9836],
        zoom: 7
      }, {
        duration: 2000,
        easing: "ease-in-out",
        speedFactor: 0.8
      }).then(() => {
        console.log('Full extent animation completed');
      }).catch((error) => {
        console.warn('Animation interrupted:', error);
      });
    }
  };

  // Load layers from DB
  useEffect(() => {
    const loadLayers = async () => {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/show-geoportal-sidebar-map/`);
      const data = await res.json();

      // Store flat layer list globally
      window.categoryLayerList = data;  
    };
    loadLayers();
  }, []);

  // Store active FeatureLayer objects
  const layerObjects = useRef({});

  // Global toggle function used by sidebar
  window.toggleCategoryLayer = (key, show) => {
    if (!mapView.current) return;

    // Find matching layer by layer_id (not key!)
    const layerInfo = window.categoryLayerList?.find(
      (l) => l.layer_id === key
    );
    if (!layerInfo) return;

    if (show) {
      const fl = new FeatureLayer({
        url: layerInfo.url,
        title: layerInfo.name || key,
        outFields: ["*"],
        visible: true,
      });

      mapView.current.map.add(fl);
      layerObjects.current[key] = fl;
      
      // Refresh legend when layer is added
      setTimeout(() => {
        if (legendWidget.current) {
          legendWidget.current.refresh();
          setTimeout(applyUpdatedLegendStyles, 300);
        }
      }, 500);
    } else {
      if (layerObjects.current[key]) {
        mapView.current.map.remove(layerObjects.current[key]);
        delete layerObjects.current[key];
        
        // Refresh legend when layer is removed
        setTimeout(() => {
          if (legendWidget.current) {
            legendWidget.current.refresh();
            setTimeout(applyUpdatedLegendStyles, 300);
          }
        }, 500);
      }
    }
  };

  // Function to apply updated legend styles
  const applyUpdatedLegendStyles = () => {
    const legendContainer = legendContainerRef.current;
    if (!legendContainer) return;

    // Update layer count
    const layerCountSpan = legendContainer.querySelector('.apex-legend-header span');
    if (layerCountSpan && mapView.current) {
      const visibleLayers = mapView.current.map.allLayers.filter(layer => 
        layer.visible && layer.title !== 'basemap'
      ).length;
      layerCountSpan.textContent = `${visibleLayers} layers`;
    }
  };

  // Toggle ArcGIS legend visibility with enhanced animation
  const toggleLegend = (e) => {
    e.preventDefault();
    setIsLegendVisible(prev => !prev);
  };

  const toggleMapLayerType = (e) => {
    e.preventDefault();
    setIsMapLayerVisible(prev => !prev);
  };

  const PageRefresh = (e) => {
    e.preventDefault();
    window.location.reload();
  };

  return (
    <div className="mapview-container">
      {!mapLoaded && (
        <motion.div 
          className="map-loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          Loading Map...
        </motion.div>
      )}
      <div 
        ref={mapViewRef} 
        className="enterprise-map-view"
        style={{ 
          height: '100vh', 
          width: '100%',
          opacity: mapLoaded ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out',
          position: 'relative'
        }}
      />

      {/* Map Icon Panel */}
      <motion.div 
        id="map_icon" 
        className="map-icon" 
        style={{position: 'absolute', zIndex: 1021, top: '20%', right: '1%', display: 'block'}}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
      >
        
        <div className="image-div">
          <motion.a 
            href="#" 
            id="mapLayer" 
            style={{
              display: 'block', 
              width: '30px', 
              height: '30px', 
              borderRadius: '50%', 
              overflow: 'hidden',
              boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.25)'
            }} 
            onClick={toggleMapLayerType}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={MapLayerIcon} alt="Not found" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
          </motion.a>
          <span className="label-text-left">Map Layers</span>
        </div>

        <div className="image-div">
          <motion.a 
            href="#" 
            id="show_search_menu" 
            style={{
              display: 'block', 
              width: '30px', 
              height: '30px', 
              borderRadius: '50%', 
              overflow: 'hidden',
              boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.25)'
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={SearchIcon} alt="Not found" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
          </motion.a>
          <span className="label-text-left">Map Search</span>
        </div>

        <div className="image-div">
          <motion.a 
            href="#" 
            id="fullExtendMap" 
            style={{
              display: 'block', 
              width: '30px', 
              height: '30px', 
              borderRadius: '50%', 
              overflow: 'hidden', 
              boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.25)'
            }} 
            onClick={fullExtentMap}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={FullExtendIcon} alt="Not found" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
          </motion.a>
          <span className="label-text-left">Full Extend Map</span>
        </div>

        <div className="image-div">
          <motion.a 
            href="#" 
            id="btn_refresh" 
            style={{
              display: 'block', 
              width: '30px', 
              height: '30px', 
              borderRadius: '50%', 
              overflow: 'hidden',
              boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.25)'
            }} 
            onClick={PageRefresh}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={RefreshIcon} alt="Not found" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
          </motion.a>
          <span className="label-text-left">Refresh</span>
        </div>

        {/* Legend Toggle Icon */}
        <div className="image-div">
          <motion.a 
            href="#" 
            id="show_map_legend" 
            style={{ 
              display: 'block', 
              width: '30px', 
              height: '30px', 
              borderRadius: '50%', 
              overflow: 'hidden', 
              boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.25)'
            }}
            onClick={toggleLegend} 
            whileHover={{ scale: 1.1, rotate: isLegendVisible ? -5 : 5 }}
            whileTap={{ scale: 0.95 }}
            animate={{ 
              backgroundColor: isLegendVisible ? 'rgba(19, 83, 163, 0.1)' : 'transparent'
            }}
            transition={{ duration: 0.3 }}
          >
            <img src={MapLegendIcon} alt="Not found" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
          </motion.a>
          <motion.span 
            className="label-text-left"
            animate={{ color: isLegendVisible ? '#1353A3' : '#000000' }}
            transition={{ duration: 0.3 }}
          >
            {isLegendVisible ? 'Hide Legend' : 'Show Legend'}
          </motion.span>
        </div>

      </motion.div>

      {/* Map Layer Types */}
      <AnimatePresence>
        {isMapLayerVisible && ( 
          <motion.div 
            key="map-layer-types" 
            className="dropdown-content" 
            id="dropdown" 
            style={{ 
              position: 'absolute', 
              zIndex: '1050', 
              right: '4rem', 
              top: '11rem', 
              backgroundColor: '#fafafa', 
              boxShadow: '0 8px 16px 0 rgba(0, 0, 0, 0.25)' 
            }}
            initial={{ opacity: 0, scale: 0.8, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="card-header-custom" style={{ padding: '0px 10px 5px 15px', backgroundColor: '#1353A3' }}>
              <div className="row"> 
                <div className="col-md-10" style={{ margin: 0, padding: '0px 10px 0px 10px', color: '#ffffff' }}> 
                  <span style={{ color: '#FFFFFF', fontSize: '13px' }}> Map Layer </span>
                </div>
                <div className="col-md-2" style={{ margin: 0, textAlign: 'right' }}> 
                  {' '} 
                </div> 
              </div>
            </div>

            <a href="#" className='map-layer-link' onClick={() => changeBasemap("topo-vector")}>
              Topographic
            </a>
            <a href="#" className='map-layer-link' onClick={() => changeBasemap("streets-vector")}>
              Streets
            </a>
            <a href="#" className='map-layer-link' onClick={() => changeBasemap("satellite")}>
              Satellite
            </a>
            <a href="#" className='map-layer-link' onClick={() => changeBasemap("hybrid")}>
              Hybrid
            </a>
            <a href="#" className='map-layer-link' onClick={() => changeBasemap("dark-gray-vector")}>
              Dark Gray
            </a>
            <a href="#" className='map-layer-link' onClick={() => changeBasemap("gray-vector")}>
              Light Gray
            </a>
            <a href="#" className='map-layer-link' onClick={() => changeBasemap("osm")}>
              OpenStreetMap
            </a>
          </motion.div>
        )} 
      </AnimatePresence>

      {/* Enhanced CSS for smooth legend animations */}
      <style jsx>{`
        .mapview-container {
          position: relative;
          width: 100%;
          height: 100vh;
        }
        
        .enterprise-map-view {
          width: 100%;
          height: 100%;
        }
        
        .map-loading {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 18px;
          color: #1353A3;
          font-weight: bold;
        }
        
        .map-icon {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        .image-div {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 15px;
        }
        
        .label-text-left {
          background: white;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          color: #000000;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          white-space: nowrap;
          opacity: 0;
          transform: translateX(-10px);
          transition: all 0.3s ease;
        }
        
        .image-div:hover .label-text-left {
          opacity: 1;
          transform: translateX(0);
        }
        
        /* Apex-style legend customization */
        .apex-legend {
          font-family: 'Segoe UI', 'Roboto', 'Arial', sans-serif;
        }
        
        .apex-legend-header {
          border-bottom: 2px solid #1353A3;
          margin-bottom: 15px;
          padding-bottom: 10px;
        }
        
        .apex-legend .esri-legend__layer-cell {
          padding: 8px 0;
          transition: background-color 0.2s ease;
        }
        
        .apex-legend .esri-legend__layer-cell:hover {
          background-color: rgba(19, 83, 163, 0.03);
          border-radius: 4px;
        }
        
        .apex-legend .esri-legend__layer-label {
          font-size: 12px;
          font-weight: 500;
          color: #333;
          display: flex;
          align-items: center;
        }
        
        .apex-legend .esri-legend__symbol {
          margin-right: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          border-radius: 4px;
        }
        
        .apex-legend .esri-legend__patch {
          border-radius: 4px;
        }
        
        .apex-legend .esri-legend__patch-line {
          border-radius: 2px;
        }
        
        /* Layer type indicators */
        .layer-type-indicator {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 8px;
          flex-shrink: 0;
        }
        
        /* Smooth scrollbar for legend */
        .legend-container::-webkit-scrollbar {
          width: 6px;
        }
        
        .legend-container::-webkit-scrollbar-track {
          background: rgba(241, 241, 241, 0.5);
          border-radius: 3px;
        }
        
        .legend-container::-webkit-scrollbar-thumb {
          background: #1353A3;
          border-radius: 3px;
        }
        
        .legend-container::-webkit-scrollbar-thumb:hover {
          background: #0d3a75;
        }
        
        .dropdown-content {
          border-radius: 8px;
          overflow: hidden;
          min-width: 180px;
        }
        
        .map-layer-link {
          display: block;
          padding: 10px 15px;
          text-decoration: none;
          color: #333;
          font-size: 14px;
          border-bottom: 1px solid #eee;
          transition: all 0.2s ease;
        }
        
        .map-layer-link:hover {
          background-color: #f0f0f0;
          color: #1353A3;
          padding-left: 20px;
        }
        
        .map-layer-link:last-child {
          border-bottom: none;
        }
        
        .card-header-custom {
          padding: 10px 15px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>

    </div>
  );
};

export default MapViewComponent;
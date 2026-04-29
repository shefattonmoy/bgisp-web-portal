import React, { useState, useEffect, useRef } from "react";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const MapSidebar = () => {
  const [loadingLayers, setLoadingLayers] = useState({});
  const [activeTab, setActiveTab] = useState("content");
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const styleRef = useRef(null);
  const [layerGroups, setLayerGroups] = useState({});

  const showMapLayer = async (layerName, isVisible) => {
    try {
      console.log(`Requesting layer data for: ${layerName}, visible: ${isVisible}`);

      // Make API call to get layer data
      const response = await fetch(`${API_BASE}/api/layers/${layerName}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          layer: layerName,
          visible: isVisible
        })
      });

      if (!response.ok) {
        throw new Error(`API call failed with status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success && data.layer) {
        const layerData = {
          layer: data.layer,
          url: data.url,
          display_name: data.display_name
        };
        console.log(`Layer data retrieved:`, layerData);
        
        // Check if we should add or remove the layer
        if (isVisible) {
          // Add layer to map
          await addLayerToMap(layerData);
          console.log(`Layer ${layerName} added to map`);
        } else {
          // Remove layer from map
          await removeLayerFromMap(layerData);
          console.log(`Layer ${layerName} removed from map`);
        }
        
        return { 
          success: true, 
          layer: layerData,
          action: isVisible ? 'added' : 'removed'
        };
      } else {
        throw new Error(data.error || 'Failed to retrieve layer data');
      }
      
    } catch (error) {
      console.error(`Error handling layer ${layerName}:`, error);
      
      return { 
        success: false, 
        layer: layerName, 
        visible: isVisible,
        error: error.message 
      };
    } finally {
      // window.setMapLoading(false);
    }
  };

  if (typeof window !== 'undefined') {
    window.showMapLayer = showMapLayer;
  }

  // Detect mobile view on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      
      // On mobile, always hide sidebar initially
      // On desktop, respect the current isVisible state
      if (mobile) {
        // Only hide on mobile if it's not already manually shown
        setIsVisible(prev => prev ? false : prev);
      }
      // On desktop transition from mobile, keep it visible by default
      else if (!mobile && !isVisible) {
        // If coming from mobile where sidebar was hidden, show it on desktop
        setIsVisible(true);
      }
    };

    // Initial check
    checkMobile();

    // Add resize listener
    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []); // Empty dependency array is fine here

  // Update map container CSS when sidebar visibility changes
  useEffect(() => {
    updateMapContainerStyle();
  }, [isVisible, isMobile]);

  useEffect(() => {
    fetch(`${API_BASE}/api/get-geocode-filter-content/`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setLayerGroups(data.data);
        }
      });
  }, []);

  // Function to update map container style
  const updateMapContainerStyle = () => {
    // Get all map container elements
    const mapContainers = document.querySelectorAll('.map-container');
    
    // If there's a style element already, remove it
    if (styleRef.current) {
      styleRef.current.remove();
    }
    
    // Create new style element
    const style = document.createElement('style');
    styleRef.current = style;
    
    if (!isVisible) {
      // When sidebar is hidden (closed)
      style.innerHTML = `
        .map-container {
          left: 0 !important;
          width: 100% !important;
          transition: left 0.3s ease, width 0.3s ease;
        }
        .main-footer {
          left: 0 !important;
          width: 100% !important;
          transition: left 0.3s ease, width 0.3s ease;
        }
      `;
    } else if (isMobile) {
      // When sidebar is visible on mobile
      style.innerHTML = `
        .map-container {
          left: 0 !important;
          width: 100% !important;
          transition: left 0.3s ease, width 0.3s ease;
        }
      `;
    } else {
      // When sidebar is visible on desktop
      style.innerHTML = `
        .map-container {
          left: 17rem !important;
          width: calc(100% - 17rem) !important;
          transition: left 0.3s ease, width 0.3s ease;
        }
      `;
    }
    
    // Add style to document head
    document.head.appendChild(style);
    
    // Also directly update map containers if they exist
    mapContainers.forEach(container => {
      if (!isVisible) {
        container.style.left = '0';
        container.style.width = '100%';
      } else if (isMobile) {
        container.style.left = '0';
        container.style.width = '100%';
      } else {
        container.style.left = '17rem';
        container.style.width = 'calc(100% - 17rem)';
      }
    });
  };

  // Toggle sidebar visibility
  const toggleSidebar = () => {
    setIsVisible(!isVisible);
  };

  // Handle close button - this should work for both mobile and desktop
  const handleClose = () => {
    setIsVisible(false);
  };

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && isVisible) {
        const sidebar = document.querySelector('.main-sidebar');
        const toggleBtn = document.querySelector('.mobile-toggle-btn');
        
        if (sidebar && 
            !sidebar.contains(event.target) && 
            toggleBtn && 
            !toggleBtn.contains(event.target)) {
          setIsVisible(false);
        }
      }
    };

    if (isMobile && isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMobile, isVisible]);

  return (
    <>
      {/* Mobile Toggle Button - Only shown on mobile when sidebar is hidden */}
      {isMobile && !isVisible && (
        <button
          className="mobile-toggle-btn"
          onClick={toggleSidebar}
          style={{
            position: "fixed",
            top: "100px",
            left: "0",
            zIndex: "1001",
            background: "linear-gradient(135deg, #2d3f72, #5063a8)",
            color: "white",
            border: "none",
            padding: "10px 15px",
            borderRadius: "0 5px 5px 0",
            cursor: "pointer",
            boxShadow: "2px 2px 5px rgba(0,0,0,0.3)",
            fontSize: "16px",
            fontWeight: "bold",
            transition: "all 0.3s ease"
          }}
        >
          ▶
        </button>
      )}

      {/* Desktop Toggle Button - Only shown on desktop when sidebar is hidden */}
      {!isMobile && !isVisible && (
        <button
          className="desktop-toggle-btn"
          onClick={toggleSidebar}
          style={{
            position: "fixed",
            top: "100px",
            left: "0",
            zIndex: "1001",
            background: "linear-gradient(135deg, #2d3f72, #5063a8)",
            color: "white",
            border: "none",
            padding: "10px 15px",
            borderRadius: "0 5px 5px 0",
            cursor: "pointer",
            boxShadow: "2px 2px 5px rgba(0,0,0,0.3)",
            fontSize: "16px",
            fontWeight: "bold",
            transition: "all 0.3s ease"
          }}
        >
          ▶
        </button>
      )}

      <aside
        className="main-sidebar bg-success sidebar-color2"
        style={{
          position: "fixed",
          top: "70px",
          bottom: "0",
          left: "0",
          zIndex: "1000",
          width: "17rem",
          boxShadow:
            "4px 0 10px -2px rgba(17, 17, 17, 0.29), 8px 0 15px -3px rgba(0, 0, 0, 0.59)",
          background:
            "linear-gradient(135deg, #2a3a7c, #6a7abc, #aabafc, #e6ebff)",
          transition: "transform 0.3s ease",
          transform: isVisible ? "translateX(0)" : "translateX(-100%)"
        }}
      >
        <div className="m-0 p-0 border-1">
          <div
            className="row m-0 fw-bold p-1"
            style={{ width: "100%", background: "linear-gradient(135deg, #2d3f72, #5063a8, #8a9ce4)", }}
          >
            <div className="col-10 border-round">
              <span style={{ fontSize: "1rem" }}>
                <button
                  className={`nav-link text-left ${
                    activeTab === "content" ? "active" : ""
                  }`}
                  style={{
                    width: "auto",
                    color: activeTab === "content" ? "#ffffff" : "black",
                    background: "none",
                    border: "none",
                  }}
                  onClick={() => setActiveTab("content")}
                >
                  Filter Content
                </button>
              </span>
            </div>

            <div className="col-6 border-round d-none">
              <span style={{ fontSize: "1rem" }}>
                <button
                  className={`nav-link text-right ${
                    activeTab === "legend" ? "active" : ""
                  }`}
                  style={{
                    width: "auto",
                    color: activeTab === "legend" ? "#ffffff" : "black",
                    paddingLeft: "10px",
                    background: "none",
                    border: "none",
                  }}
                  onClick={() => setActiveTab("legend")}
                >
                  Basemaps
                </button>
              </span>
            </div>
          </div>

          {/* Content Tab */}
          <div
            className="col-md-12"
            id="contentDiv"
            style={{
              fontSize: "14px",
              height: "66vh",
              display: activeTab === "content" ? "block" : "none",
            }}
          >
            <div
              className="form-group text-white"
              style={{
                maxHeight: "61vh",
                overflowY: "auto",
                margin: "10px 0px 0px 0px",
              }}
            >
             
              <ul className="treeview">
                {Object.entries(layerGroups).map(([groupName, layers]) => (
                  <li key={groupName}>
                    <input type="checkbox" id={groupName} />
                    <label htmlFor={groupName}>{groupName}</label>
                    <ul>
                      {layers.map(layer => (
                        <li key={layer.layer_id}>
                          <label>
                            {layer.layer_display_name}
                            <input
                              className="content-category"
                              type="checkbox"
                              value={layer.layer_id}
                              style={{ margin: "2px 0px 0px 10px" }}
                              onChange={(e) =>
                                window.showMapLayer(layer.layer_id, e.target.checked)
                              }
                            />
                          </label>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
             
            </div>
          </div>
        </div>

        {/* Close button - visible when sidebar is visible */}
        {isVisible && (
          <button
            className={isMobile ? "mobile-close-btn" : "desktop-close-btn"}
            onClick={handleClose}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              background: "rgba(0,0,0,0.5)",
              color: "white",
              border: "none",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              cursor: "pointer",
              zIndex: "1002",
              fontSize: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            ×
          </button>
        )}
      </aside>

      {/* Add responsive CSS */}
      <style>
        {`
          /* Mobile styles */
          @media (max-width: 768px) {
            .main-sidebar {
              width: 85vw !important;
              max-width: 300px;
              box-shadow: 5px 0 15px rgba(0,0,0,0.3);
            }
            
            body.sidebar-collapse .map-container {
              left: 0 !important;
              width: 100% !important;
            }
          }

          /* Tablet styles - sidebar visible with full width */
          @media (min-width: 769px) and (max-width: 1024px) {
            .main-sidebar {
              width: 17rem !important;
            }
          }
          /* Desktop styles */
          @media (min-width: 1025px) {
            .main-sidebar {
              width: 17rem !important;
            }
          }
        `}
      </style>
    </>
  );
};

export async function addLayerToMap(layerData) {
  try {
    const map = window._arcgisMap;
    const view = window._arcgisView; 

    if (!map || !view) {
      console.error("Map or View not initialized yet");
      return;
    }

    const layerId = layerData.layer;
    const layerUrl = layerData.url;

    if (window._mapLayers[layerId]) {
      window._mapLayers[layerId].visible = true;
      return;
    }

    const layer = new FeatureLayer({
      url: layerUrl,
      id: layerId,
      title: layerData.display_name || layerId,
      visible: true,
      outFields: ["*"]
    });

    window.setMapLoading(true); // 🔥 spinner ON

    map.add(layer);

    const layerView = await view.whenLayerView(layer);

    const handle = layerView.watch("updating", (updating) => {
      if (!updating) {
        window.setMapLoading(false);
        handle.remove(); 
      }
    });

    window._mapLayers[layerId] = layer;
  } catch (err) {
    console.error("Error adding layer:", err);
    window.setMapLoading(false);
  }
}


export async function removeLayerFromMap(layerData) {
  try {
    const map = window._arcgisMap;
    if (!map) {
      console.error("Map not initialized yet");
      return;
    }

    const layerId = layerData.layer;
    const layer = window._mapLayers[layerId];

    if (!layer) {
      console.warn(`Layer ${layerId} not found on map`);
      return;
    }

    map.remove(layer);
    delete window._mapLayers[layerId];

    console.log(`Layer removed: ${layerId}`);
  } catch (err) {
    console.error("Error removing layer:", err);
  }
}

export default MapSidebar;
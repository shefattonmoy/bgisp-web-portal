// src/pages/map/layouts/MapSidebar.jsx
import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const MapSidebar = () => {
  const [activeTab, setActiveTab] = useState("content");
  const [mainCategories, setMainCategories] = useState([]);
  const [layersData, setLayersData] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});

  useEffect(() => {
    fetchLayerData();
  }, []);

  const fetchLayerData = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/get-geoportal-map-content/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      
      if (result.success) {
        setMainCategories(result.data.main_categories || []);
        setLayersData(result.data.layers_by_main_category || {});
      } else {
        setMainCategories([]);
        setLayersData({});
      }
    } catch (error) {
      console.error("Error fetching layer data:", error);
      setMainCategories([]);
      setLayersData({});
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const renderLayerCheckbox = (layer) => {
    return (
      <li key={layer.id}>
        <label>
          {layer.category_display_name}
          <input
            className="content-category"
            type="checkbox"
            value={layer.category_id}
            style={{ margin: "2px 0px 0px 10px" }}
            onChange={(e) => window.toggleCategoryLayer(e.target.value, e.target.checked)}
          />
        </label>
      </li>
    );
  };

  const renderDynamicSubsection = (mainCategory, subCategory) => {
    const layers = layersData[mainCategory]?.with_subcategory?.[subCategory] || [];
    
    if (layers.length === 0) return null;

    // Sort by sorting_order
    const sortedLayers = [...layers].sort((a, b) => {
      return (a.sorting_order || 0) - (b.sorting_order || 0);
    });

    return sortedLayers.map(layer => renderLayerCheckbox(layer));
  };

  const renderLayersWithoutSubcategory = (mainCategory) => {
    const layers = layersData[mainCategory]?.without_subcategory || [];
    
    if (layers.length === 0) return null;

    // Sort by sorting_order
    const sortedLayers = [...layers].sort((a, b) => {
      return (a.sorting_order || 0) - (b.sorting_order || 0);
    });

    return sortedLayers.map(layer => renderLayerCheckbox(layer));
  };

  const renderMainCategory = (mainCategory) => {
    const categoryData = layersData[mainCategory];
    if (!categoryData) return null;

    const hasSubcategories = Object.keys(categoryData.with_subcategory || {}).length > 0;
    const hasDirectLayers = (categoryData.without_subcategory || []).length > 0;
    
    if (!hasSubcategories && !hasDirectLayers) return null;

    const mainCategoryId = mainCategory.toLowerCase().replace(/\s+/g, '-');
    
    return (
      <li key={mainCategoryId}>
        <input 
          type="checkbox" 
          id={mainCategoryId} 
          checked={expandedCategories[mainCategoryId]}
          onChange={() => toggleCategory(mainCategoryId)}
        />
        <label htmlFor={mainCategoryId}>{mainCategory}</label>
        <ul style={{ display: expandedCategories[mainCategoryId] ? 'block' : 'none' }}>
          {/* Render direct layers (without subcategory) first */}
          {hasDirectLayers && renderLayersWithoutSubcategory(mainCategory)}
          
          {/* Render layers with subcategories */}
          {hasSubcategories && Object.keys(categoryData.with_subcategory).map(subCategory => {
            const subCategoryId = `${mainCategoryId}-${subCategory}`.toLowerCase().replace(/\s+/g, '-');
            return (
              <li key={subCategory}>
                <input 
                  type="checkbox" 
                  id={subCategoryId}
                  checked={expandedCategories[subCategoryId]}
                  onChange={() => toggleCategory(subCategoryId)}
                />
                <label htmlFor={subCategoryId}>{subCategory}</label>
                <ul style={{ display: expandedCategories[subCategoryId] ? 'block' : 'none' }}>
                  {renderDynamicSubsection(mainCategory, subCategory)}
                </ul>
              </li>
            );
          })}
        </ul>
      </li>
    );
  };

  if (loading) {
    return (
      <aside
        className="main-sidebar bg-success sidebar-color2"
        style={{
          position: "absolute",
          top: "70px",
          bottom: "0",
          zIndex: "1000",
          width: "17rem",
          boxShadow:
            "4px 0 10px -2px rgba(17, 17, 17, 0.29), 8px 0 15px -3px rgba(0, 0, 0, 0.59)",
          background:
            "linear-gradient(135deg, #2a3a7c, #6a7abc, #aabafc, #e6ebff)",
        }}
      >
        <div className="d-flex justify-content-center align-items-center h-100">
          <div className="spinner-border text-light" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="main-sidebar bg-success sidebar-color2"
      style={{
        position: "absolute",
        top: "70px",
        bottom: "0",
        zIndex: "1000",
        width: "17rem",
        boxShadow:
          "4px 0 10px -2px rgba(17, 17, 17, 0.29), 8px 0 15px -3px rgba(0, 0, 0, 0.59)",
        background:
          "linear-gradient(135deg, #2a3a7c, #6a7abc, #aabafc, #e6ebff)",
      }}
    >
      <div className="m-0 p-0 border-1">
        <div
          className="row m-0 fw-bold p-2"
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
              {/* Dynamically render all main categories */}
              {mainCategories.length > 0 ? (
                mainCategories.map(mainCategory => renderMainCategory(mainCategory))
              ) : (
                <li className="text-center text-white p-3">
                  No categories found. Please configure map layers in the database.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default MapSidebar;
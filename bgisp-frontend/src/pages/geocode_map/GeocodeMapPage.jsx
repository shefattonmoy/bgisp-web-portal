// src/pages/geocode_map/GeocodeMapPage.jsx
import React, { useEffect, useRef, useState } from "react";
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import WebTileLayer from "@arcgis/core/layers/WebTileLayer";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import GroupLayer from "@arcgis/core/layers/GroupLayer";
import Legend from "@arcgis/core/widgets/Legend";
import LayerList from "@arcgis/core/widgets/LayerList";
import UniqueValueRenderer from "@arcgis/core/renderers/UniqueValueRenderer";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol";
import Color from "@arcgis/core/Color";
import LabelClass from "@arcgis/core/layers/support/LabelClass";
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel";
import Graphic from "@arcgis/core/Graphic";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine";
import { Modal, Button, Form } from "react-bootstrap";
import Select from "react-select";
import axios from "axios";
import "@arcgis/core/assets/esri/themes/light/main.css";
import "../../styles/geocodeManagement.css";
import useAuthRedirect from "../../hooks/authRedirect";

const GeocodeManagement = () => {
  useEffect(() => {
    document.title = "Geocode Map";
    setaccessToken(localStorage.getItem("access_token"));
    // getAccessToken();
  }, []);

  const mapRef = useRef(null);
  const sketchVMRef = useRef(null);
  const myMapRef = useRef(null);
  const myViewRef = useRef(null);
  const drawnGraphicsRef = useRef([]);
  const boundaryLayerRef = useRef(null);
  const editLayerRef = useRef(null);
  const highlightHandleRef = useRef(null);
  const [selectedFeatures, setSelectedFeatures] = useState([]);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [showNewGeoCodeAddModal, setShowNewGeoCodeAddModal] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [formData, setFormData] = useState({});
  const [editModal, setEditModal] = useState(false);

  // Panel states
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showToolsPanel, setShowToolsPanel] = useState(false);
  const [showBaseMapPanel, setShowBaseMapPanel] = useState(false);
  const [activeBaseMap, setActiveBaseMap] = useState("Open Street Map");

  // Base map layer references
  const osmLayerRef = useRef(null);
  const topoLayerRef = useRef(null);
  const satelliteLayerRef = useRef(null);
  const emptyLayerRef = useRef(null);

  // Layer references
  const divisionLayerRef = useRef(null);
  const districtLayerRef = useRef(null);
  const upazilaLayerRef = useRef(null);
  const unionLayerRef = useRef(null);

  // State for API data
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [citycorporations, setCityCorporations] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [unions, setUnions] = useState([]);
  const [municipalities, setMunicipalities] = useState([]);
  const [mauzas, setMauzas] = useState([]);
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [loadingUpazila, setLoadingUpazila] = useState(false);

  const [divisions1, setDivisions1] = useState([]);
  
  const [districts1, setDistricts1] = useState([]);
  const [cityCorporations1, setCityCorporations1] = useState([]);
  const [upazilas1, setUpazilas1] = useState([]);
  const [municipalities1, setMunicipalities1] = useState([]);
  const [unions1, setUnions1] = useState([]);
  const [mauzas1, setMauzas1] = useState([]);
  const [villages1, setVillages1] = useState([]);

  // State for selected filters
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedCityCorporation, setSelectedCityCorporation] = useState(null);
  const [selectedUpazila, setSelectedUpazila] = useState(null);
  const [selectedUnion, setSelectedUnion] = useState(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState(null);
  const [selectedMauza, setSelectedMouza] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);

  const [selectedDivision1, setSelectedDivision1] = useState(null);
  const [selectedDistrict1, setSelectedDistrict1] = useState(null);
  const [selectedCityCorporation1, setSelectedCityCorporation1] = useState(null);
  const [selectedUpazila1, setSelectedUpazila1] = useState(null);
  const [selectedMunicipality1, setSelectedMunicipality1] = useState(null);
  const [selectedUnion1, setSelectedUnion1] = useState(null);
  const [selectedMauza1, setSelectedMouza1] = useState(null);
  const [selectedVillage1, setSelectedVillage1] = useState(null);

  // Check New Geo-Code states
  const [checking, setChecking] = useState(false);
  const [geoCode, setGeoCode] = useState("");
  const [newGeoCode, setNewGeoCode] = useState("");
  const [newName, setNewName] = useState("");

  const [accessToken, setaccessToken] = useState("");
  const [mapLoading, setMapLoading] = useState(false);

  // Redirect if user is not authenticated
  useAuthRedirect();

  // Correction level options
  const correctionLevelOptions = [
    { value: "1", label: "Division" },
    { value: "2", label: "District" },
    { value: "3", label: "City Corporations" },
    { value: "4", label: "Upazila" },
    { value: "5", label: "Municipality" },
    { value: "6", label: "Union" },
    { value: "7", label: "Mauza" },
    { value: "8", label: "Village" },
  ];
  const [correctionLevel, setCorrectionLevel] = useState(
    correctionLevelOptions[0],
  );

  // API base URL
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

  // Fetch divisions (UPDATED for Django endpoint)
  const fetchDivisions = async (search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_divisions/`, {
        params: { search },
      });
      const formatted = response.data.map((item) => ({
        division_id: item.division_id,
        value: item.division_code,
        label: `${item.division_name_en} (${item.division_geo_code})`,
        name: item.division_name_en,
        geo_code: item.division_geo_code,
      }));
      setDivisions(formatted);
      setDivisions1(formatted);
    } catch (error) {
      console.error("Error fetching divisions:", error);
      setError("Failed to load divisions");
    }
  };

  // Fetch districts based on division (UPDATED for Django endpoint)
  const fetchDistricts = async (division_geo_code, search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_districts/`, {
        params: {
          division_geo_code: division_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        district_id: item.district_id,
        value: item.district_code,
        label: `${item.district_name_en} (${item.district_geo_code})`,
        name: item.district_name_en,
        geo_code: item.district_geo_code,
        division_id: item.division_id,
      }));
      setDistricts(formatted);
      setDistricts1(formatted);
    } catch (error) {
      console.error("Error fetching districts:", error);
      setError("Failed to load districts");
    }
  };

  const fetchAllCityCorporations = async ( search = "") => {
    try {
      const response = await axios.get(
        `${API_BASE}/api/get_citycorporations/`,
        {
          params: {
            search: search,
          },
        },
      );

      const formatted = response.data.map((item) => ({
        city_id: item.city_id,
        value: item.city_code,
        label: `${item.city_name_en} (${item.city_geo_code})`,
        name: item.city_name_en,
        geo_code: item.city_geo_code,
        district_id: item.district_id,
        district_geo_code: item.district_geo_code,
      }));
      setCityCorporations(formatted);
      setCityCorporations1(formatted);
    } catch (error) {
      console.error("Error fetching city corporations:", error);
      setError("Failed to load city corporations");
    }
  };

  const fetchCityCorporations = async (district_geo_code, search = "") => {
    try {
      const response = await axios.get(
        `${API_BASE}/api/get_citycorporations/`,
        {
          params: {
            district_geo_code: district_geo_code,
            search: search,
          },
        },
      );
      const formatted = response.data.map((item) => ({
        city_id: item.city_id,
        value: item.city_code,
        label: `${item.city_name_en} (${item.city_geo_code})`,
        name: item.city_name_en,
        geo_code: item.city_geo_code,
        district_id: item.district_id,
        district_geo_code: item.district_geo_code,
      }));
      setCityCorporations(formatted);
      setCityCorporations1(formatted);
    } catch (error) {
      console.error("Error fetching city corporations:", error);
      setError("Failed to load city corporations");
    }
  };
  // Fetch upazilas based on district (UPDATED for Django endpoint)
  const fetchUpazilas = async (district_geo_code, search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_upazilas/`, {
        params: {
          district_geo_code: district_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        upazila_id: item.upazila_id,
        value: item.upazila_code,
        label: `${item.upazila_name_en} (${item.upazila_geo_code})`,
        name: item.upazila_name_en,
        geo_code: item.upazila_geo_code,
        district_id: item.district_id,
      }));
      setUpazilas(formatted);
      setUpazilas1(formatted);
    } catch (error) {
      console.error("Error fetching upazilas:", error);
      setError("Failed to load upazilas");
    }
  };

  const fetchUpazilasByCityCorporation = async (
    city_geo_code,
    search = "",
  ) => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_upazilas/`, {
        params: {
          city_geo_code: city_geo_code,
          search: search,
        },
      });

      const formatted = response.data.map((item) => ({
        upazila_id: item.upazila_id,
        value: item.upazila_code,
        label: `${item.upazila_name_en} (${item.upazila_geo_code})`,
        name: item.upazila_name_en,
        geo_code: item.upazila_geo_code,
      }));

      setUpazilas(formatted);
      setUpazilas1(formatted);
    } catch (error) {
      console.error("Error fetching upazilas:", error);
      setError("Failed to load upazilas");
    }
  };

  const fetchMunicipalities = async (upazila_geo_code, search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_municipalities/`, {
        params: {
          upazila_geo_code: upazila_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        municipality_id: item.municipality_id,
        value: item.municipality_code,
        label: `${item.municipality_name_en} (${item.municipality_geo_code})`,
        name: item.municipality_name_en,
        geo_code: item.municipality_geo_code,
        upazila_id: item.upazila_id,
        upazila_geo_code: item.upazila_geo_code,
      }));
      setMunicipalities(formatted);
      setMunicipalities1(formatted);
    } catch (error) {
      console.error("Error fetching municipalities:", error);
      setError("Failed to load municipalities");
    }
  };

  // Fetch unions based on upazila (UPDATED for Django endpoint)
  const fetchUnions = async (upazila_geo_code, search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_unions/`, {
        params: {
          upazila_geo_code: upazila_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        union_id: item.union_id,
        value: item.uni_code,
        label: `${item.uni_name_en} (${item.uni_geo_code})`,
        name: item.uni_name_en,
        geo_code: item.uni_geo_code,
        upazila_id: item.upazila_id,
      }));
      setUnions(formatted);
      setUnions1(formatted);
    } catch (error) {
      console.error("Error fetching unions:", error);
      setError("Failed to load unions");
    }
  };

  const fetchUnionsByMunicipality = async (
    municipality_geo_code,
    search = "",
  ) => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_unions/`, {
        params: {
          municipality_geo_code: municipality_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        union_id: item.union_id,
        value: item.uni_code,
        label: `${item.uni_name_en} (${item.uni_geo_code})`,
        name: item.uni_name_en,
        geo_code: item.uni_geo_code,
        upazila_id: item.upazila_id,
      }));
      setUnions(formatted);
      setUnions1(formatted);
    } catch (error) {
      console.error("Error fetching unions:", error);
      setError("Failed to load unions");
    }
  };

  // Fetch mauzas based on union (UPDATED for Django endpoint)
  const fetchMouzas = async (union_geo_code, search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_mauzas/`, {
        params: {
          union_geo_code: union_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        mauza_id: item.muz_id,
        value: item.muz_code,
        label: `${item.muz_name_en} (${item.muz_geo_code})`,
        name: item.muz_name_en,
        geo_code: item.muz_geo_code,
        union_id: item.union_id,
      }));
      setMauzas(formatted);
      setMauzas1(formatted);
    } catch (error) {
      console.error("Error fetching mauzas:", error);
      setError("Failed to load mauzas");
    }
  };

  // Fetch villages based on Mauza (UPDATED for Django endpoint)
  const fetchVillages = async (mauza_geo_code, search = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/get_villages/`, {
        params: {
          mauza_geo_code: mauza_geo_code,
          search: search,
        },
      });
      const formatted = response.data.map((item) => ({
        village_id: item.vilg_id,
        value: item.vilg_code,
        label: `${item.vilg_name_en} (${item.vilg_geo_code})`,
        name: item.vilg_name_en,
        geo_code: item.vilg_geo_code,
        mauza_id: item.mauza_id,
      }));
      setVillages(formatted);
      setVillages1(formatted);

      console.log("Villages data:", formatted);
    } catch (error) {
      console.error("Error fetching villages:", error);
      setError("Failed to load villages");
    }
  };

  const levelConfig = {
    1: {
      name: "Division",
      endpoint: "/geocode_api/division/",
      selected: selectedDivision1,
      idField: "division_id",
      buildPayload: () => ({
        DivisionCode: newGeoCode,
        DivisionGeoCode: newGeoCode,
        DivisionNewGeoCode: newGeoCode,
        DivisionName: newName,
        DivisionNameNew: newName,
        DivisionNameBn: "",
        DivisionNameNewBn: "",
      }),
      refresh: fetchDivisions,
    },
    2: {
      name: "District",
      endpoint: "/geocode_api/district/",
      selected: selectedDistrict1,
      idField: "district_id",
      buildPayload: () => ({
        DivisionId: selectedDivision1.division_id,
        DivisionGeoCode: selectedDivision1.geo_code,
        DistrictCode: newGeoCode,
        DistrictGeoCode: selectedDivision1.geo_code + newGeoCode,
        DistrictNewGeoCode: selectedDivision1.geo_code + newGeoCode,
        DistrictName: newName,
        DistrictNameNew: newName,
        DistrictNameBn: "",
        DistrictNameNewBn: "",
      }),
      refresh: () => fetchDistricts(selectedDivision1.geo_code),
    },

    3: {
      name: "City Corporation",
      endpoint: "/geocode_api/city_corporation/",
      selected: selectedCityCorporation1,
      idField: "city_id",
      buildPayload: () => ({
        DistrictId: selectedDistrict1.district_id,
        DistrictGeoCode: selectedDistrict1.geo_code,
        CityCorporationCode: newGeoCode,
        CityCorporationGeoCode: selectedDistrict1.geo_code + newGeoCode,
        CityCorporationNewGeoCode: selectedDistrict1.geo_code + newGeoCode,
        CityCorporationName: newName,
        CityCorporationNewName: newName,
        CityCorporationNameBn: "",
        CityCorporationNewNameBn: "",
      }),
      refresh: fetchAllCityCorporations//() => fetchCityCorporations(selectedDistrict1.geo_code),
    },
    4: {
      name: "Upazila",
      endpoint: "/geocode_api/upazila/",
      selected: selectedUpazila1,
      idField: "upazila_id",
      buildPayload: () => ({
        DistrictId: selectedDistrict1.district_id,
        DistrictGeoCode: selectedDistrict1.geo_code,
        UpazilaCode: newGeoCode,
        UpazilaGeoCode: selectedDistrict1.geo_code + (selectedCityCorporation1 ? selectedCityCorporation1.value : "00") + newGeoCode,
        UpazilaNewGeoCode: selectedDistrict1.geo_code +(selectedCityCorporation1 ? selectedCityCorporation1.value : "00") + newGeoCode,
        UpazilaName: newName,
        UpazilaNameNew: newName,
        UpazilaNameBn: "",
        UpazilaNameNewBn: "",
        IsCityCorporation: selectedCityCorporation1? 1: 0,
        CityCorporationId: selectedCityCorporation1? selectedCityCorporation1.city_id : null,
        CityCorporationGeoCode: selectedCityCorporation1? selectedCityCorporation1.geo_code : selectedDistrict1.geo_code+"00",
      }),
      refresh: () => fetchUpazilas(selectedDistrict1.geo_code),
    },

    5: {
      name: "Municipality",
      endpoint: "/geocode_api/municipality/",
      selected: selectedMunicipality1,
      idField: "municipality_id",
      buildPayload: () => ({
        UpazilaId: selectedUpazila1.upazila_id,
        UpazilaGeoCode: selectedUpazila1.geo_code,
        MunicipalityCode: newGeoCode,
        MunicipalityGeoCode: selectedUpazila1.geo_code + newGeoCode,
        MunicipalityNewGeoCode: selectedUpazila1.geo_code + newGeoCode,
        MunicipalityName: newName,
        MunicipalityNewName: newName,
        MunicipalityNameBn: "",
        MunicipalityNewNameBn: "",
      }),
      refresh: () => fetchMunicipalities(selectedUpazila1.geo_code),
    },
    6: {
      name: "Union",
      endpoint: "/geocode_api/union/",
      selected: selectedUnion1,
      idField: "union_id",
      buildPayload: () => ({
        UpazilaId: selectedUpazila1.upazila_id,
        UpazilaGeoCode: selectedUpazila1.geo_code,
        UnionCode: newGeoCode,
        UnionGeoCode: selectedUpazila1.geo_code + (selectedMunicipality1 ? selectedMunicipality1.value : "00") + newGeoCode,
        UnionNewGeoCode: selectedUpazila1.geo_code + (selectedMunicipality1 ? selectedMunicipality1.value : "00") + newGeoCode,
        UnionName: newName,
        UnionNewName: newName,
        UnionNameBn: "",
        UnionNewNameBn: "",
        IsMunicipality: selectedMunicipality1 ? 1 : 0,
        MunicipalityId: selectedMunicipality1? selectedMunicipality1.municipality_id : null,
        MunicipalityGeoCode: selectedMunicipality1? selectedMunicipality1.geo_code : selectedUpazila1.geo_code+"00",
      }),
      refresh: () => fetchUnions(selectedUpazila1.geo_code),
    },
    7: {
      name: "Mauza",
      endpoint: "/geocode_api/mauza/",
      selected: selectedMauza1,
      idField: "mauza_id",
      buildPayload: () => ({
        UnionId: selectedUnion1.upazila_id,
        UnionGeoCode: selectedUnion1.geo_code,
        MauzaCode: newGeoCode,
        MauzaGeoCode: selectedUnion1.geo_code + newGeoCode,
        MauzaNewGeoCode: selectedUnion1.geo_code + newGeoCode,
        MauzaName: newName,
        MauzaNewName: newName,
        MauzaNameBn: "",
        MauzaNewNameBn: "",
      }),
      refresh: () => fetchMouzas(selectedUnion1.geo_code),
    },

    8: {
      name: "Village",
      endpoint: "/geocode_api/village/",
      selected: selectedVillage,
      idField: "village_id",
    },
  };

  const handleDeleteGeoCode = async () => {
    if (!correctionLevel?.value) {
      alert("Please select a correction level");
      return;
    }

    const config = levelConfig[correctionLevel.value];

    if (!config) {
      alert("Invalid correction level");
      return;
    }

    const selectedItem = config.selected;
    const itemId = selectedItem?.[config.idField];

    if (!itemId) {
      alert(`Please select a ${config.name} to delete`);
      return;
    }

    // Confirmation
    const isConfirmed = window.confirm(
      `Are you sure you want to delete this ${config.name} (ID: ${itemId})?\nThis action cannot be undone.`,
    );
    if (!isConfirmed) return;

    try {
      const response = await fetch(API_BASE + config.endpoint + itemId, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        alert(`${config.name} deleted successfully`);

        // Clear selection
        if (correctionLevel.value === "1") setSelectedDivision1(null);
        if (correctionLevel.value === "2") setSelectedDistrict1(null);
        if (correctionLevel.value === "3") setSelectedCityCorporation1(null);
        if (correctionLevel.value === "4") setSelectedUpazila1(null);
        if (correctionLevel.value === "5") setSelectedMunicipality1(null);
        if (correctionLevel.value === "6") setSelectedUnion1(null);
        if (correctionLevel.value === "7") setSelectedMouza1(null);
        if (correctionLevel.value === "8") setSelectedVillage1(null);

        // Refresh list
        config.refresh();
      } else {
        const errorText = await response.text();
        alert(`Error deleting ${config.name}: ${errorText}`);
      }
    } catch (err) {
      console.error("Network error:", err);
      alert("Network error: " + err.message);
    }
  };

  const handleAddGeoCode = async () => {
    if (!correctionLevel?.value) {
      alert("Please select a correction level");
      return;
    }

    const config = levelConfig[correctionLevel.value];

    if (!config) {
      alert("Invalid correction level");
      return;
    }

    if (!newGeoCode || !newName) {
      alert("GeoCode and Name are required");
      return;
    }

    const basePayload = {
      SortingOrder: 99,
      IsActive: true,
      UpdateDate: new Date().toISOString().split("T")[0],
      UpdateBy: "admin",
      Remark: "Added via frontend",
    };

    const payload = {
      ...basePayload,
      ...config.buildPayload(),
    };

    try {
      const response = await fetch(API_BASE + config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert(`${config.name} added successfully`);
        config.refresh();
      } else {
        const errorText = await response.text();
        alert(`Error adding ${config.name}: ${errorText}`);
      }
    } catch (err) {
      console.error("Network error:", err);
      alert("Network error: " + err.message);
    }
  };

  // Handle correction level change
  const handleCorrectionLevelChange = (option) => {
    setCorrectionLevel(option);

    // Reset all selections
    setSelectedDivision(null);
    setSelectedDistrict(null);
    setSelectedCityCorporation(null);
    setSelectedUpazila(null);
    setSelectedMunicipality(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    setSelectedDivision1(null);
    setSelectedDistrict1(null);
    setSelectedUpazila1(null);
    setSelectedUnion1(null);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    // Reset dependent dropdowns
    setDistricts([]);
    setCityCorporations([]);
    setUpazilas([]);
    setUnions([]);
    setMunicipalities([]);
    setMauzas([]);
    setVillages([]);

    setDistricts1([]);
    setUpazilas1([]);
    setUnions1([]);
    setMauzas1([]);
    setVillages1([]);

    // Remove existing boundary layer
    if (boundaryLayerRef.current && myMapRef.current) {
      myMapRef.current.remove(boundaryLayerRef.current);
      boundaryLayerRef.current.destroy();
      boundaryLayerRef.current = null;
    }

    let layerUrl = "";
    let layerTitle = "";

    // Load initial data based on correction level
    if (option) {
      switch (option.value) {
        case "1": // Division
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_division_boundary_aam/FeatureServer/369";
          layerTitle = "Division Boundary";
          fetchDivisions();
          break;
        case "2": // District
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_district_boundary_aam/FeatureServer/370";
          layerTitle = "District Boundary";
          fetchDivisions();
          break;
        case "3": // City Corporations
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_citycorporation_boundary_aam/FeatureServer/371";
          layerTitle = "City Corporation Boundary";
          fetchDivisions();
          break;
        case "4": // Upazila
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_upazilathana_boundary_aam/FeatureServer/367";
          layerTitle = "Upazila Boundary";
          fetchDivisions();
          break;
        case "5": // Municipality
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_municipality_boundary_aam/FeatureServer/372";
          layerTitle = "Municipality Boundary";
          fetchDivisions();
          break;
        case "6": // Union
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_unionward_boundary_aam/FeatureServer/366";
          layerTitle = "Union Boundary";
          fetchDivisions();
          break;
        case "7": // Mauza
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_mauza_boundary_aam/FeatureServer/362";
          layerTitle = "Mauza Boundary";
          fetchDivisions();
          break;
        case "8": // Village
          layerUrl =
            "https://www.arcgisbd.com/server/rest/services/BBS009/geo_village_boundary_aam/FeatureServer/368";
          layerTitle = "Village Boundary";
          fetchDivisions();
          break;
        default:
          break;
      }

      // Add new boundary layer
      if (layerUrl && myMapRef.current) {
        const newLayer = new FeatureLayer({
          url: layerUrl,
          title: layerTitle,
          outFields: ["*"],
          definitionExpression: "1=1",
          visible: true,
        });
        boundaryLayerRef.current = newLayer;
        myMapRef.current.add(newLayer);
      }
    }
  };

  // Apply filter to boundary layer
  const applyFilter = (fieldName, code) => {
    if (boundaryLayerRef.current) {
      if (code) {
        const whereClause = `${fieldName} = '${code}'`;
        console.log("Where Clause:", whereClause);
        boundaryLayerRef.current.definitionExpression = whereClause;
      } else {
        boundaryLayerRef.current.definitionExpression = "1=1";
      }
    }
  };

  // Apply multi-filter for multiple codes
  const applyMultiFilter = (fieldName, codes) => {
    if (boundaryLayerRef.current && codes.length > 0) {
      const whereClause = codes
        .map((code) => `${fieldName} = '${code}'`)
        .join(" OR ");
      boundaryLayerRef.current.definitionExpression = whereClause;
    } else if (boundaryLayerRef.current) {
      boundaryLayerRef.current.definitionExpression = "1=1";
    }
  };

  // Event handlers for main filter panel
  const handleDivisionChange = async (option) => {
    setSelectedDivision(option);
    setSelectedDistrict(null);
    setSelectedDistrict(null);
    setSelectedUpazila(null);
    setSelectedUnion(null);
    setSelectedMunicipality(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    // Reset dependent dropdowns
    setDistricts([]);
    setCityCorporations([]);
    setUpazilas([]);
    setUnions([]);
    setMunicipalities([]);
    setMauzas([]);
    setVillages([]);

    if (option) {
      await fetchDistricts(option.geo_code);
      applyFilter("division_geo_code", option.geo_code);
    }
  };

  const handleDistrictChange = async (option) => {
    setSelectedDistrict(option);
    setSelectedCityCorporation(null);
    setSelectedUpazila(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    // Reset dependent dropdowns
    setUpazilas([]);
    setCityCorporations([]);
    setUnions([]);
    setMauzas([]);
    setVillages([]);

    if (option) {
      fetchCityCorporations(option.geo_code);
      //fetchAllCityCorporations();
      fetchUpazilas(option.geo_code);
      applyFilter("district_geo_code", option.geo_code);
    }
  };

  const handleCityCorporationChange = (option) => {
    setSelectedCityCorporation(option);
    setSelectedUpazila(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    setUnions([]);
    setMauzas([]);
    setVillages([]);

    if (option) {
      setLoadingUpazila(true);
      fetchUpazilasByCityCorporation(option.geo_code).finally(() =>
        setLoadingUpazila(false),
      );
      applyFilter("city_geo_code", option.geo_code);
    } else {
      setUpazilas([]);
    }
  };

  const handleUpazilaChange = async (option) => {
    setSelectedUpazila(option);
    setSelectedMunicipality(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    // Reset dependent dropdown
    setMunicipalities([]);
    setUnions([]);
    setMauzas([]);
    setVillages([]);

    if (option) {
      fetchMunicipalities(option.geo_code);
      fetchUnions(option.geo_code);
      applyFilter("upazila_thana_geo_code", option.geo_code);
    }
  };

  const handleMunicipalityChange = async (option) => {
    setSelectedMunicipality(option);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    // Reset dependent dropdowns
    setUnions([]);
    setMauzas([]);
    setVillages([]);

    if (option) {
      await fetchUnionsByMunicipality(option.geo_code);
      applyFilter("municipality_geo_code", option.geo_code);
    }
  };

  const handleUnionChange = async (option) => {
    setSelectedUnion(option);
    setSelectedMouza(null);
    setSelectedVillage(null);

    // Reset dependent dropdown
    setMauzas([]);
    setVillages([]);

    if (option) {
      await fetchMouzas(option.geo_code);
      applyFilter("union_ward_geo_code", option.geo_code);
    }
  };

  const handleMouzaChange = async (option) => {
    setSelectedMouza(option);
    setSelectedVillage(null);

    // Reset dependent dropdown
    setVillages([]);

    if (option) {
      await fetchVillages(option.geo_code);
      applyFilter("mauza_geo_code", option.geo_code);
    }
  };

  const handleVillageChange = (option) => {
    setSelectedVillage(option);
    applyFilter("village_geo_code", option.geo_code);
  };

  // Event handlers for modal filter panel
  const handleDivisionChangeModal = async (option) => {
    fetchAllCityCorporations();
    setSelectedDivision1(option);
    setSelectedDistrict1(null);
    setSelectedUpazila1(null);
    setSelectedUnion1(null);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    // Reset dependent dropdowns
    setDistricts1([]);
    setUpazilas1([]);
    setUnions1([]);
    setMauzas1([]);
    setVillages1([]);

    if (option) {
      await fetchDistricts(option.geo_code || option.value);
    }
  };

  const handleDistrictChangeModal = async (option) => {
    setSelectedDistrict1(option);
    setSelectedCityCorporation1(null);
    setSelectedUpazila1(null);
    setSelectedUnion1(null);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    // Reset dependent dropdowns
    setUpazilas1([]);
    setCityCorporations1([]);
    setUnions1([]);
    setMauzas1([]);
    setVillages1([]);

    if (option) {
      fetchCityCorporations(option.geo_code);
      //fetchAllCityCorporations();
      await fetchUpazilas(option.geo_code);
    }
  };

  const handleCityCorporationChangeModal = (option) => {
    setSelectedCityCorporation1(option);
    setSelectedUpazila1(null);
    setSelectedUnion1(null);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    setUnions1([]);
    setMauzas1([]);
    setVillages1([]);

    if (option) {
      setLoadingUpazila(true);
      fetchUpazilasByCityCorporation(option.geo_code).finally(() =>
        setLoadingUpazila(false),
      );
      applyFilter("city_geo_code", option.geo_code);
    } else {
      setUpazilas([]);
    }
  };

  const handleUpazilaChangeModal = async (option) => {
    setSelectedUpazila1(option);
    setSelectedMunicipality1(null);
    setSelectedUnion1(null);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    // Reset dependent dropdown
    setMunicipalities1([]);
    setUnions1([]);
    setMauzas1([]);
    setVillages1([]);

    if (option) {
      fetchMunicipalities(option.geo_code);
      await fetchUnions(option.geo_code || option.value);
    }
  };

  const handleMunicipalityChangeModal = async (option) => {
    setSelectedMunicipality1(option);
    setSelectedUnion1(null);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    // Reset dependent dropdowns
    setUnions1([]);
    setMauzas1([]);
    setVillages1([]);

    if (option) {
      await fetchUnionsByMunicipality(option.geo_code);
      applyFilter("municipality_geo_code", option.geo_code);
    }
  };

  const handleUnionChangeModal = async (option) => {
    setSelectedUnion1(option);
    setSelectedMouza1(null);
    setSelectedVillage1(null);

    // Reset dependent dropdown
    setMauzas1([]);
    setVillages1([]);

    if (option) {
      await fetchMouzas(option.geo_code || option.value);
    }
  };

  const handleMouzaChangeModal = async (option) => {
    setSelectedMouza1(option);
    setSelectedVillage1(null);

    // Reset dependent dropdown
    setVillages1([]);
    if (option) {
      await fetchVillages(option.geo_code || option.value);
    }
  };

  const handleVillageChangeModal = (option) => {
    setSelectedVillage1(option);
  };

  // Search handlers
  const handleDivisionSearch = (inputValue) => {
    fetchDivisions(inputValue);
  };

  const handleDistrictSearch = (inputValue) => {
    if (selectedDivision) {
      fetchDistricts(
        selectedDivision.geo_code || selectedDivision.value,
        inputValue,
      );
    }
  };

  const handleUpazilaSearch = (inputValue) => {
    if (selectedDistrict) {
      fetchUpazilas(
        selectedDistrict.geo_code || selectedDistrict.value,
        inputValue,
      );
    }
  };

  const handleUnionSearch = (inputValue) => {
    if (selectedUpazila) {
      fetchUnions(
        selectedUpazila.geo_code || selectedUpazila.value,
        inputValue,
      );
    }
  };

  const handleMouzaSearch = (inputValue) => {
    if (selectedUnion) {
      fetchMouzas(selectedUnion.geo_code || selectedUnion.value, inputValue);
    }
  };

  const handleVillageSearch = (inputValue) => {
    if (selectedMauza) {
      fetchVillages(selectedMauza.geo_code || selectedMauza.value, inputValue);
    }
  };

  const applyReset = () => {
    setSelectedDivision(null);
    setSelectedDistrict(null);
    setSelectedUpazila(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);
    setCorrectionLevel(null);
    setError(null);

    // Reset the dependent dropdowns
    setDistricts([]);
    setUpazilas([]);
    setUnions([]);
    setMauzas([]);
    setVillages([]);
  };

  const changeBaseMap = (baseMapName) => {
    // Hide all base maps
    if (osmLayerRef.current) osmLayerRef.current.visible = false;
    if (topoLayerRef.current) topoLayerRef.current.visible = false;
    if (satelliteLayerRef.current) satelliteLayerRef.current.visible = false;
    if (emptyLayerRef.current) emptyLayerRef.current.visible = false;

    // Show selected base map
    switch (baseMapName) {
      case "Open Street Map":
        if (osmLayerRef.current) osmLayerRef.current.visible = true;
        break;
      case "Topo Map":
        if (topoLayerRef.current) topoLayerRef.current.visible = true;
        break;
      case "Satellite":
        if (satelliteLayerRef.current) satelliteLayerRef.current.visible = true;
        break;
      case "No Base Map":
        if (emptyLayerRef.current) emptyLayerRef.current.visible = true;
        break;
      default:
        if (osmLayerRef.current) osmLayerRef.current.visible = true;
    }

    setActiveBaseMap(baseMapName);
  };

  const alphabet = Array.from({ length: 26 }, (_, i) => ({
      number: i + 1,
      letter: String.fromCharCode(97 + i),
    }));

  // Geo-code suggestion function
  const suggestGeoCode = (adminAreaList, newName, length) => {
    if (!newName) return null;

    // Step 0: ensure upazilaList is an array
    const list = Array.isArray(adminAreaList) ? [...adminAreaList] : [];
    // Step 1: create new upazila object with code "00" (padded to length)
    const newAdminArea = {
      value: 0,
      name: newName,
    };

    // Step 2: add new upazila to the list
    const exists = list.some(
      (item) => item.name?.toLowerCase() === newAdminArea.name.toLowerCase(),
    );

    if (!exists) {
      list.push(newAdminArea);
    } else {
      return "Admin area with the same name and value already exists.";
    }

    // Step 3: sort the list alphabetically by name
    list.sort((a, b) => a.name.localeCompare(b.name));

    console.log("Sorted List:", list);

    // Step 4: find the index of the new upazila
    var newIndex = list.findIndex((item) => item.name === newName);

    // Step 5: find previous and next upazila
    var prevAdminArea = newIndex > 0 ? list[newIndex - 1] : -1;
    var nextAdminArea =
      newIndex < list.length - 1
        ? list[newIndex + 1]
        : newIndex < (length == 3 ? 999 : 99)
          ? newIndex
          : length == 3
            ? 1000
            : 100;

    console.log("Previous Admin Area Value:", prevAdminArea?.value ?? null);
    console.log("Next Admin Area Value:", nextAdminArea?.value ?? null);

    var preValue = prevAdminArea?.value ?? 1;
    var nextValue = nextAdminArea?.value ?? (length == 3 ? 999 : 99);

    if (length === 3 && preValue === 1) {
      if (correctionLevel.value === "6") {
        preValue = 100;
      } else {
        preValue = 1;
      }
    }
    const formatValue = (val) => String(val).padStart(length, "0");
    
    if (correctionLevel.value === "1") {
      var position = alphabet.find(item => item.letter === newName.charAt(0).toLowerCase()).number;
      alert(alphabet[position].letter);
      return(
        "\nCode: " + Math.round((parseInt(formatValue(preValue)) + parseInt(formatValue(nextValue))) / 2) + "\n"+
        "Rang: "+ formatValue(preValue) + ">  Geo-Code < " + formatValue(nextValue)
      ); // return updated sorted list

    } else {
      return (
        "\nCode: " + Math.round((parseInt(formatValue(preValue)) + parseInt(formatValue(nextValue))) / 2) + "\n"+
        "Rang: "+ formatValue(preValue) + ">  Geo-Code < " + formatValue(nextValue)
      ); // return updated sorted list
    }
  };

  const handleCheckGeoCode = (name) => {
    if (!name) {
      alert("Please enter a name first");
      return;
    }

    if (correctionLevel) {
      let newCode = "";
      let codeLength = 0;
      switch (correctionLevel.value) {
        case "1": // Division
          codeLength = 2;
          const divisionArray = divisions1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(divisionArray, name, codeLength);
          break;
        case "2": // District
          codeLength = 2;
          const districtArray = districts1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(districtArray, name, codeLength);
          break;

        case "3": // City Corporation
          codeLength = 2;
          const cityArray = cityCorporations1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(cityArray, name, codeLength);
          break;

        case "4": // U
          // pazila
          codeLength = 2;
          const upazilaArray = upazilas1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(upazilaArray, name, codeLength);
          break;

        case "5": // U
          // pazila
          codeLength = 2;
          const municipalityArray = municipalities1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(municipalityArray, name, codeLength);
          break;

        case "6": // Union
          codeLength = 3;
          const unionArray = unions1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(unionArray, name, codeLength);
          break;

        case "7": // Mauza
          codeLength = 3;
          const mauzaArray = mauzas1.map((item) => ({
            value: Number(String(item.value)),
            name: item.name,
          }));
          newCode = suggestGeoCode(mauzaArray, name, codeLength);
          break;
        default:
          newCode = "Not implemented for this level";
      }

      setChecking(true);
      setGeoCode(newCode);

      setTimeout(() => {
        alert("Suggested Geo-Code: " + newCode);
        setChecking(false);
      }, 1000);
    }
  };

  // Update selected features
  const handleUpdateAllFeatures = async () => {
    const layer = boundaryLayerRef.current;

    if (
      !layer ||
      !Array.isArray(selectedFeatures) ||
      selectedFeatures.length === 0
    ) {
      alert("No features selected");
      return;
    }
    //alert(correctionLevel.value + " " + selectedDivision.name + " = " + selectedDivision.value + " | " + selectedDistrict.value + " : " + selectedUnion.value + " : " + selectedUnion.value);

    let fieldsToUpdate = {
      division_code: (f) => selectedDivision1.geo_code, // dynamic value based on feature                // numeric update
    };
    if (correctionLevel) {
      switch (correctionLevel.value) {
        case "1": // Division
          fieldsToUpdate = {
            division_code: (f) => f.division_code,
            division_geo_code: (f) => selectedDivision1.geo_code,
            division_name: (f) => selectedDivision1.name, // dynamic value based on feature                // numeric update
          };

          break;
        case "2": // District
          fieldsToUpdate = {
            division_geo_code: (f) => selectedDivision1.geo_code,
            division_name: (f) => selectedDivision1.name,
            district_geo_code: (f) =>
              selectedDivision1.geo_code + f.district_code,
          };

          break;

        case "4": // Upazila
          fieldsToUpdate = {
            division_geo_code: (f) => selectedDivision1.geo_code,
            division_name: (f) => selectedDivision1.name,
            district_geo_code: (f) => selectedDistrict1.geo_code,
            district_name: (f) => selectedDistrict1.name,
            upazila_thana_geo_code: (f) =>
              selectedDistrict1.geo_code + f.upazila_thana_code,
          };

          break;

        case "6": // Union
          fieldsToUpdate = {
            division_geo_code: (f) => selectedDivision1.geo_code,
            division_name: (f) => selectedDivision1.name,
            district_geo_code: (f) => selectedDistrict1.geo_code,
            district_name: (f) => selectedDistrict1.name,
            upazila_thana_geo_code: (f) => selectedUpazila1.geo_code,
            upazila_thana_name: (f) => selectedUpazila1.name,
            union_ward_geo_code: (f) =>
              selectedUpazila1.geo_code + f.union_ward_code,
          };
          break;

        case "7": // Mauza
          fieldsToUpdate = {
            division_geo_code: (f) => selectedDivision1.geo_code,
            division_name: (f) => selectedDivision1.name,
            district_geo_code: (f) => selectedDistrict1.geo_code,
            district_name: (f) => selectedDistrict1.name,
            upazila_thana_geo_code: (f) => selectedUpazila1.geo_code,
            upazila_thana_name: (f) => selectedUpazila1.name,
            union_ward_geo_code: (f) => selectedUnion1.geo_code,
            union_ward_name: (f) => selectedUnion1.name,
            mauza_geo_code: (f) => selectedUnion1.geo_code + f.mauza_code, // field to update
          };

          //   mauza_name: null
          //   mauza_code: null
          //   division_geo_code: null
          //   division_name: null
          //   district_geo_code: null
          //   district_name: null
          //   city_geo_code: null
          //   city_name: null
          //   upazila_thana_geo_code: null
          //   upazila_thana_name: null
          //   municipality_geo_code: null
          //   municipality_name: null
          //   union_ward_geo_code: null
          //   union_ward_name: null
          //   mauza_geo_code: null

          break;

        case "8": // Village
          fieldsToUpdate = {
            division_geo_code: (f) => selectedDivision1.geo_code,
            division_name: (f) => selectedDivision1.name,
            district_geo_code: (f) => selectedDistrict1.geo_code,
            district_name: (f) => selectedDistrict1.name,
            upazila_thana_geo_code: (f) => selectedUpazila1.geo_code,
            upazila_thana_name: (f) => selectedUpazila1.name,
            union_ward_geo_code: (f) => selectedUnion1.geo_code,
            union_ward_name: (f) => selectedUnion1.name,
            mauza_geo_code: (f) => selectedMauza1.geo_code, // field to update
            mauza_name: (f) => selectedMauza1.name,
            village_geo_code: (f) => selectedMauza1.geo_code + f.village_code,
          };

          //  mauza_name: null
          //   mauza_code: null
          //   division_geo_code: null
          //   division_name: null
          //   district_geo_code: null
          //   district_name: null
          //   city_geo_code: null
          //   city_name: null
          //   upazila_thana_geo_code: null
          //   upazila_thana_name: null
          //   municipality_geo_code: null
          //   municipality_name: null
          //   union_ward_geo_code: null
          //   union_ward_name: null
          //   mauza_geo_code: null

          break;

        // Other levels will need parent selections first
        default:
          break;
      }
    }

    try {
      // const updateFeatures = selectedFeatures.map((f) => ({
      //   attributes: {
      //     objectid: f.objectid, // REQUIRED
      //     mauza_geo_code: selectedUnion.value + f.mauza_code, // field to update
      //   },
      // }));
      const updateFeatures = selectedFeatures.map((f) => {
        // Build dynamic attributes
        const dynamicAttributes = {};
        for (const key in fieldsToUpdate) {
          dynamicAttributes[key] = fieldsToUpdate[key](f); // compute value per feature
        }

        return {
          attributes: {
            objectid: f.objectid, // required by FeatureLayer
            ...dynamicAttributes, // spread all dynamic fields
          },
        };
      });

      if (updateFeatures.length === 0) {
        alert("No valid features to update");
        return;
      }
      const { updateFeatureResults } = await layer.applyEdits({
        updateFeatures,
      });

      const success = updateFeatureResults?.filter((r) => !r.success);
      if (success?.length) {
        console.error(" Feature updates:", success);

        alert(`${success.length} feature(s)  updated`);
        boundaryLayerRef.current.refresh();
        setShowModal(false);
        return;
      }
    } catch (error) {
      console.error("ApplyEdits error:", error);
      alert("Failed to update features.");
    }
  };

  // Initialize map
  useEffect(() => {
    fetchDivisions();
    fetchAllCityCorporations();
    let view;

    if (mapRef.current) {
      // Base layers
      const osmLayer = new WebTileLayer({
        urlTemplate: "https://tile.openstreetmap.org/{level}/{col}/{row}.png",
        title: "Open Street Map",
        listMode: "hide",
        visible: true,
      });
      osmLayerRef.current = osmLayer;

      const topoLayer = new WebTileLayer({
        urlTemplate:
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{level}/{row}/{col}",
        title: "Topo Map",
        visible: false,
      });
      topoLayerRef.current = topoLayer;

      const satelliteLayer = new WebTileLayer({
        urlTemplate:
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{level}/{row}/{col}",
        title: "Satellite",
        visible: false,
      });
      satelliteLayerRef.current = satelliteLayer;

      const emptyLayer = new WebTileLayer({
        urlTemplate: "",
        title: "No Base Map",
        visible: false,
      });
      emptyLayerRef.current = emptyLayer;

      // Group base maps
      const baseMapGroup = new GroupLayer({
        title: "Base Maps",
        layers: [osmLayer, topoLayer, satelliteLayer, emptyLayer],
        visibilityMode: "exclusive",
      });

      // Main Map
      const map = new Map({
        layers: [osmLayer],
      });
      myMapRef.current = map;

      // Edit layer
      const editLayer = new GraphicsLayer({
        title: "Edit Layer",
        listMode: "hide",
      });
      map.add(editLayer);
      editLayerRef.current = editLayer;

      // Feature Layers
      const divisionLayer = new FeatureLayer({
        url: "https://www.arcgisbd.com/server/rest/services/BBS009/geo_division_boundary_aam/FeatureServer/369",
        title: "Division Boundary",
        outFields: ["*"],
        visible: false,
      });
      divisionLayerRef.current = divisionLayer;

      const districtLayer = new FeatureLayer({
        url: "https://www.arcgisbd.com/server/rest/services/BBS009/geo_district_boundary_aam/FeatureServer/370",
        title: "District Boundary",
        outFields: ["*"],
        visible: false,
      });
      districtLayerRef.current = districtLayer;

      const upazilaLayer = new FeatureLayer({
        url: "https://www.arcgisbd.com/server/rest/services/BBS009/geo_upazilathana_boundary_aam/FeatureServer/367",
        title: "Upazila Boundary",
        outFields: ["*"],
        visible: false,
      });
      upazilaLayerRef.current = upazilaLayer;

      const unionLayer = new FeatureLayer({
        url: "https://www.arcgisbd.com/server/rest/services/BBS009/geo_unionward_boundary_aam/FeatureServer/366",
        title: "Union/Ward Boundary",
        outFields: ["*"],
        visible: false,
      });
      unionLayerRef.current = unionLayer;

      // Initial boundary layer (Division by default)
      boundaryLayerRef.current = new FeatureLayer({
        url: "https://www.arcgisbd.com/server/rest/services/BBS009/geo_division_boundary_aam/FeatureServer/369",
        title: "Division Boundary",
        outFields: ["*"],
        visible: true,
      });

      // Add all layers to the map
      map.addMany([
        baseMapGroup,
        divisionLayer,
        districtLayer,
        upazilaLayer,
        unionLayer,
        boundaryLayerRef.current,
      ]);

      // Create the View
      view = new MapView({
        container: mapRef.current,
        map: map,
        center: [90.5837, 23.9836],
        zoom: 7,
      });
      myViewRef.current = view;

      // expose globally so Sidebar can access
      window._arcgisMap = map;
      window._arcgisView = view;

      // registry for added layers
      window._mapLayers = {};
      window.setMapLoading = setMapLoading;

      // Legend Widget
      const legend = new Legend({
        view: view,
      });

      const sketchVM = new SketchViewModel({
        view: view,
        layer: boundaryLayerRef.current,
        polygonSymbol: new SimpleFillSymbol({
          color: [51, 51, 204, 0.4],
          outline: { color: [0, 0, 0], width: 1 },
        }),
      });
      sketchVMRef.current = sketchVM;

      view.ui.add(legend, "bottom-left");

      // Selection handling
      let currentSelected = {};
      let highlightHandle = null;

      async function updateHighlight(view, boundaryLayer) {
        const layerView = await view.whenLayerView(boundaryLayer);
        if (highlightHandle) {
          highlightHandle.remove();
          highlightHandle = null;
        }
        const graphicsToHighlight = Object.values(currentSelected).map(
          (f) => f.graphic,
        );
        if (graphicsToHighlight.length > 0) {
          highlightHandle = layerView.highlight(graphicsToHighlight);
          highlightHandleRef.current = highlightHandle;
        }
      }

      view.on("click", async (event) => {
        try {
          const multiSelect = event.native.shiftKey;
          const hitResponse = await view.hitTest(event);
          const feature = hitResponse.results.find(
            (r) => r.graphic && r.graphic.layer === boundaryLayerRef.current,
          );

          if (feature) {
            const selectedAttr = {
              ...feature.graphic.attributes,
              graphic: feature.graphic,
            };

            if (multiSelect) {
              if (currentSelected[selectedAttr.objectid]) {
                delete currentSelected[selectedAttr.objectid];
              } else {
                currentSelected[selectedAttr.objectid] = selectedAttr;
              }
            } else {
              currentSelected = {};
              currentSelected[selectedAttr.objectid] = selectedAttr;
              if (highlightHandle) {
                highlightHandle.remove();
                highlightHandle = null;
              }
            }
            updateHighlight(view, boundaryLayerRef.current);
            setSelectedFeatures(Object.values(currentSelected));
            setShowModal(true);
          }
        } catch (error) {
          console.error(error);
        }
      });
    }
    // Cleanup
    return () => {
      if (view) {
        view.destroy();
      }
    };
  }, []);

  // Custom styles for react-select
  const customSelectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "32px",
      fontSize: "0.875rem",
      borderColor: state.isFocused ? "#0d6efd" : "#dee2e6",
      boxShadow: state.isFocused
        ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)"
        : "none",
      "&:hover": {
        borderColor: "#86b7fe",
      },
    }),
    option: (base, state) => ({
      ...base,
      fontSize: "0.875rem",
      backgroundColor: state.isSelected
        ? "#0d6efd"
        : state.isFocused
          ? "#e7f1ff"
          : "white",
      color: state.isSelected ? "white" : "#212529",
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 100000, // high enough
    }),
    singleValue: (base) => ({
      ...base,
      fontSize: "0.875rem",
    }),
    placeholder: (base) => ({
      ...base,
      fontSize: "0.875rem",
      color: "#6c757d",
    }),
  };

  const handleSave = async () => {
    if (!editingFeature || !boundaryLayerRef.current) return;

    const updatedAttributes = Object.fromEntries(
      Object.entries(editingFeature.attributes).filter(
        ([key]) => key !== "graphic",
      ),
    );

    const attributesToUpdate = { ...updatedAttributes, ...formData };
    const updateFeature = {
      attributes: attributesToUpdate,
    };

    try {
      console.log("Updating feature with attributes:", updateFeature);
      const result = await boundaryLayerRef.current.applyEdits({
        updateFeatures: [updateFeature],
      });

      console.log("Feature updated:", result);
      setEditingFeature(null);
      //setFormData({});
      setEditModal(false);
      setShowModal(false);

      alert("Feature updated successfully!");
    } catch (err) {
      console.error("Error updating feature:", err);
      alert("Failed to update feature.");
    }
  };

  // Tool button component
  const ToolButton = ({
    children,
    title,
    variant = "primary",
    onClick,
    icon,
  }) => (
    <Button
      variant={variant}
      className={`tool-button ${variant} shadow-sm`}
      title={title}
      onClick={onClick}
    >
      <i className={`bi ${icon} me-1`}></i>
      <span className="tool-text">{children}</span>
    </Button>
  );

  return (
    <>
      <div className="map-container">
        {mapLoading && (
          <div className="map-spinner-overlay">
            <div className="map-spinner"></div>
          </div>
        )}
        {/* Top-right control icons */}
        <div className="control-icons">
          <div
            className={`control-icon ${showFilterPanel ? "active" : ""}`}
            title="Filter Options"
            onClick={() => {
              setShowFilterPanel(!showFilterPanel);
              if (showFilterPanel) setShowBaseMapPanel(false);
            }}
          >
            <i className="bi bi-sliders2-vertical"></i>
          </div>

          <div
            className={`control-icon ${showBaseMapPanel ? "active" : ""}`}
            title="Base Maps"
            onClick={() => {
              setShowBaseMapPanel(!showBaseMapPanel);
              if (showBaseMapPanel) setShowFilterPanel(false);
            }}
          >
            <i className="bi bi-map"></i>
          </div>

          <div
            className={`control-icon ${showToolsPanel ? "active" : ""}`}
            title="Editing Tools"
            onClick={() => setShowToolsPanel(!showToolsPanel)}
            style={{display: 'none' }}
          >
            <i className="bi bi-tools"></i>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilterPanel && (
          <div
            className="filter-panel fade-in shadow"
            style={{ minWidth: "300px" }}
          >
            <div className="panel-title">
              <i className="bi bi-sliders2-vertical"></i>
              Filter Option
            </div>
            <div
              className="mt-0"
              style={{
                maxHeight: "550px",
                overflowY: "auto",
                paddingRight: "15px",
              }}
            >
              <div className="select-option-section">
                <label className="select-label">Select Level</label>
                <Select
                  className="react-select-container"
                  classNamePrefix="react-select"
                  value={correctionLevel}
                  onChange={handleCorrectionLevelChange}
                  options={correctionLevelOptions}
                  isSearchable
                  placeholder="Select correction level"
                  noOptionsMessage={() => "No options found"}
                  styles={customSelectStyles}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />
              </div>

              <button
                className="btn btn-primary w-100 mt-1"
                onClick={() => {
                  setShowNewGeoCodeAddModal(true);
                }}
              >
                <i className="bi bi-plus-circle"></i> Add New Geo Code
              </button>

              {/* Conditionally render administrative level selects based on correction level */}
              <div className="mt-3">
                {/* Division field - shown for all correction levels except maybe village */}
                {(correctionLevel?.value === "1" ||
                  correctionLevel?.value === "2" ||
                  correctionLevel?.value === "3" ||
                  correctionLevel?.value === "4" ||
                  correctionLevel?.value === "5" ||
                  correctionLevel?.value === "6" ||
                  correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">Division</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedDivision}
                      onChange={handleDivisionChange}
                      options={divisions}
                      isSearchable
                      placeholder="Select Division"
                      noOptionsMessage={() => "No division found"}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {/* District field - shown for district level and higher */}
                {(correctionLevel?.value === "2" ||
                  correctionLevel?.value === "3" ||
                  correctionLevel?.value === "4" ||
                  correctionLevel?.value === "5" ||
                  correctionLevel?.value === "6" ||
                  correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">District</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedDistrict}
                      onChange={handleDistrictChange}
                      options={districts}
                      isSearchable
                      placeholder="Select District"
                      noOptionsMessage={() => "No district found"}
                      isDisabled={!selectedDivision}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {/* CityCorporation field - shown for district level and higher */}
                {(correctionLevel?.value === "3" ||
                  correctionLevel?.value === "4" ||
                  correctionLevel?.value === "5" ||
                  correctionLevel?.value === "6" ||
                  correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">City Corporations</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedCityCorporation}
                      onChange={handleCityCorporationChange}
                      options={citycorporations}
                      isSearchable
                      placeholder="Select City Corporation"
                      noOptionsMessage={() => "No city corporation found"}
                      isDisabled={!selectedDistrict}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {/* Upazila field - shown for upazila level and higher */}
                {(correctionLevel?.value === "4" ||
                  correctionLevel?.value === "5" ||
                  correctionLevel?.value === "6" ||
                  correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">Upazila</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedUpazila}
                      onChange={handleUpazilaChange}
                      options={upazilas}
                      isSearchable
                      placeholder="Select Upazila"
                      noOptionsMessage={() => "No upazila found"}
                      isDisabled={!selectedDistrict}
                      isLoading={loadingUpazila}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {(correctionLevel?.value === "5" ||
                  correctionLevel?.value === "6" ||
                  correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">Municipality </label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedMunicipality}
                      onChange={handleMunicipalityChange}
                      options={municipalities}
                      isSearchable
                      placeholder="Select Municipality"
                      noOptionsMessage={() => "No municipality found"}
                      isDisabled={!selectedUpazila}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {/* Union field - shown for union level and higher */}
                {(correctionLevel?.value === "6" ||
                  correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">Union</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedUnion}
                      onChange={handleUnionChange}
                      options={unions}
                      isSearchable
                      placeholder="Select Union"
                      noOptionsMessage={() => "No union found"}
                      isDisabled={!selectedUpazila}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {/* Mauza field - shown for Mauza and village levels */}
                {(correctionLevel?.value === "7" ||
                  correctionLevel?.value === "8") && (
                  <div className="mb-3">
                    <label className="select-label">Mauza</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedMauza}
                      onChange={handleMouzaChange}
                      options={mauzas}
                      isSearchable
                      placeholder="Select Mauza"
                      noOptionsMessage={() => "No Mauza found"}
                      isDisabled={!selectedUnion}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}

                {/* Village field - shown only for village level */}
                {correctionLevel?.value === "8" && (
                  <div className="mb-3">
                    <label className="select-label">Village</label>
                    <Select
                      className="react-select-container"
                      classNamePrefix="react-select"
                      value={selectedVillage}
                      onChange={handleVillageChange}
                      options={villages}
                      isSearchable
                      placeholder="Select Village"
                      noOptionsMessage={() => "No village found"}
                      isDisabled={!selectedMauza}
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BaseMap Panel */}
        {showBaseMapPanel && (
          <div className="basemap-panel fade-in">
            <div className="panel-title">
              <i className="bi bi-map"></i>
              Base Maps
            </div>
            <div className="basemap-options">
              <div
                className={`basemap-option ${
                  activeBaseMap === "Open Street Map" ? "active" : ""
                }`}
                onClick={() => changeBaseMap("Open Street Map")}
              >
                <i className="bi bi-map"></i>
                <span>Topo Map</span>
              </div>
              <div
                className={`basemap-option ${
                  activeBaseMap === "Topo Map" ? "active" : ""
                }`}
                onClick={() => changeBaseMap("Topo Map")}
              >
                <i className="bi bi-globe"></i>
                <span>Open Street Map</span>
              </div>
              <div
                className={`basemap-option ${
                  activeBaseMap === "Satellite" ? "active" : ""
                }`}
                onClick={() => changeBaseMap("Satellite")}
              >
                <i className="bi bi-satellite"></i>
                <span>Satellite</span>
              </div>

              <div
                className={`basemap-option ${
                  activeBaseMap === "No Base Map" ? "active" : ""
                }`}
                onClick={() => changeBaseMap("No Base Map")}
              >
                <i className="bi bi-square"></i>
                <span>No Base Map</span>
              </div>
            </div>
          </div>
        )}

        {/* Tools Panel */}
        {showToolsPanel && (
          <div className="tools-panel fade-in">
            <div className="tools-header">
              <div className="tools-title">
                <i className="bi bi-tools"></i>
                Editing Tools
              </div>
              <button
                className="tools-toggle"
                onClick={() => setShowToolsPanel(false)}
                aria-label="Close tools"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="tool-buttons">
              <ToolButton
                title="Draw a new polygon on the map"
                variant="success"
                onClick={() => {
                  const sketchVM = sketchVMRef.current;
                  if (!sketchVM) return;

                  alert("Click on the map to start drawing the polygon.");
                  sketchVM.removeAllEventListeners?.("create");

                  sketchVM.on("create", async (event) => {
                    if (event.state === "complete") {
                      const newGraphic = new Graphic({
                        geometry: event.graphic.geometry,
                        attributes: {
                          UNION_WARD: "New Ward",
                          mauza_name: "New Mauza",
                        },
                        symbol: event.graphic.symbol,
                      });

                      drawnGraphicsRef.current.push(newGraphic);

                      try {
                        const result =
                          await boundaryLayerRef.current.applyEdits({
                            addFeatures: [newGraphic],
                          });
                        console.log("Polygon added:", result);
                      } catch (error) {
                        console.error("Error adding polygon:", error);
                      }
                    }
                  });

                  sketchVM.create("polygon");
                }}
                icon="bi-pencil-square"
              >
                Draw Polygon
              </ToolButton>

              <ToolButton
                title="Split a polygon on the map"
                variant="warning"
                onClick={() => {
                  if (!sketchVMRef.current || !boundaryLayerRef.current) return;
                  if (!selectedFeatures.length) {
                    alert("Please select a polygon first to split.");
                    return;
                  }

                  alert(
                    "Draw a line across the selected polygon(s) to split it.",
                  );

                  const sketchVM = sketchVMRef.current;
                  sketchVM.removeAllEventListeners?.("create");

                  sketchVM.on("create", async (event) => {
                    if (event.state === "complete") {
                      const splitLine = event.graphic.geometry;
                      const boundaryLayer = boundaryLayerRef.current;

                      try {
                        const updatedGraphics = [];

                        for (const f of selectedFeatures) {
                          const feature = f.graphic;

                          if (
                            geometryEngine.intersects(
                              feature.geometry,
                              splitLine,
                            )
                          ) {
                            const splitResult = geometryEngine.cut(
                              feature.geometry,
                              splitLine,
                            );

                            alert(
                              "Processing polygon with OBJECTID: " +
                                feature.attributes.objectid,
                            );

                            if (splitResult.length > 0) {
                              splitResult.forEach((geom) => {
                                const newGraphic = new Graphic({
                                  geometry: geom,
                                  attributes: feature.attributes,
                                  symbol: feature.symbol,
                                });
                                updatedGraphics.push(newGraphic);
                              });

                              await boundaryLayer.applyEdits({
                                deleteFeatures: [feature],
                                addFeatures: updatedGraphics,
                              });

                              console.log(
                                "Polygon split successfully!",
                                updatedGraphics,
                              );
                            }
                          }
                        }
                      } catch (error) {
                        console.error("Error splitting polygon:", error);
                        alert("Failed to split polygon.");
                      }
                    }
                  });

                  sketchVM.create("polyline");
                }}
                icon="bi-scissors"
              >
                Split Polygon
              </ToolButton>

              <ToolButton
                title="Merge selected polygons on the map"
                variant="primary"
                onClick={async () => {
                  if (!boundaryLayerRef.current) return;

                  if (selectedFeatures.length < 2) {
                    alert("Please select at least two polygons to merge.");
                    return;
                  }

                  const boundaryLayer = boundaryLayerRef.current;

                  try {
                    const sortedFeatures = [...selectedFeatures].sort(
                      (a, b) => a.objectid - b.objectid,
                    );

                    const baseAttributes = sortedFeatures[0].graphic.attributes;
                    const geometries = sortedFeatures.map(
                      (f) => f.graphic.geometry,
                    );
                    const mergedGeometry = geometryEngine.union(geometries);

                    if (!mergedGeometry) {
                      alert("Failed to merge polygons.");
                      return;
                    }

                    const mergedGraphic = new Graphic({
                      geometry: mergedGeometry,
                      attributes: baseAttributes,
                      symbol: sortedFeatures[0].graphic.symbol,
                    });

                    const deleteGraphics = selectedFeatures.map(
                      (f) => f.graphic,
                    );

                    const result = await boundaryLayer.applyEdits({
                      deleteFeatures: deleteGraphics,
                      addFeatures: [mergedGraphic],
                    });

                    console.log("Merge result:", result);
                    alert("Selected polygons merged successfully!");
                  } catch (err) {
                    console.error("Error merging polygons:", err);
                    alert("Failed to merge polygons.");
                  }
                }}
                icon="bi-node-plus"
              >
                Merge Polygons
              </ToolButton>

              <ToolButton
                title="Edit polygon on the map"
                variant="info"
                onClick={async () => {
                  if (!sketchVMRef.current || !boundaryLayerRef.current) {
                    console.error(
                      "SketchViewModel or boundaryLayer not found!",
                    );
                    return;
                  }

                  if (!selectedFeatures.length) {
                    alert("Select a polygon first to edit.");
                    return;
                  }

                  try {
                    const objectId = selectedFeatures[0].objectid;
                    const query = boundaryLayerRef.current.createQuery();
                    query.objectIds = [objectId];
                    query.outFields = ["*"];
                    const { features } =
                      await boundaryLayerRef.current.queryFeatures(query);

                    const featureToEdit = features[0];

                    editLayerRef.current.removeAll();
                    editLayerRef.current.add(featureToEdit);

                    if (features.length) {
                      sketchVMRef.current.layer = editLayerRef.current;
                      sketchVMRef.current.update([featureToEdit]);
                    } else {
                      console.error("Feature not found in FeatureLayer");
                    }

                    sketchVMRef.current.on("update", async (event) => {
                      if (event.state === "complete") {
                        const updateFeature = {
                          attributes: event.graphics[0].attributes,
                          geometry: event.graphics[0].geometry,
                        };

                        try {
                          const result =
                            await boundaryLayerRef.current.applyEdits({
                              updateFeatures: [updateFeature],
                            });
                          console.log("Updated feature result:", result);
                        } catch (err) {
                          console.error("Error updating polygon:", err);
                        }
                      }
                    });
                  } catch (err) {
                    console.error("Error starting polygon edit:", err);
                  }
                }}
                icon="bi-pencil-fill"
              >
                Edit Polygon
              </ToolButton>

              <ToolButton
                title="Delete selected polygons"
                variant="danger"
                onClick={async () => {
                  const boundaryLayer = boundaryLayerRef.current;
                  if (!boundaryLayer) {
                    console.error("Boundary layer reference not found!");
                    return;
                  }

                  if (!selectedFeatures.length > 0) {
                    alert("No polygon to remove.");
                    return;
                  }

                  const confirmed = window.confirm(
                    "Are you sure you want to delete the selected polygon(s)?",
                  );
                  if (!confirmed) return;

                  const objectIdsToDelete = selectedFeatures.map(
                    (f) => f.objectid || f.attributes?.objectid,
                  );

                  const query = boundaryLayer.createQuery();
                  query.objectIds = objectIdsToDelete;

                  const { features } = await boundaryLayer.queryFeatures(query);

                  try {
                    const result = await boundaryLayer.applyEdits({
                      deleteFeatures: features,
                    });
                    console.log("Deleted polygons:", result);
                    drawnGraphicsRef.current = [];
                  } catch (err) {
                    console.error("Error deleting polygons:", err);
                  }
                }}
                icon="bi-trash"
              >
                Delete Polygons
              </ToolButton>

              <ToolButton
                title="Clear Selection on the map"
                variant="secondary"
                onClick={async () => {
                  const sketchVM = sketchVMRef.current;
                  if (sketchVM) {
                    sketchVM.cancel();
                    alert("Clear Selection.");
                  }
                  if (highlightHandleRef.current) {
                    highlightHandleRef.current.remove();
                    highlightHandleRef.current = null;
                  }
                }}
                icon="bi-x-circle"
              >
                Clear Selection
              </ToolButton>
            </div>
          </div>
        )}

        <div
          ref={mapRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        ></div>
      </div>

      {/* Selected Features Modal */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        size="lg"
        className="feature-modal"
      >
        <Modal.Header closeButton className="bg-gradient bg-light">
          <Modal.Title>
            <i className="bi bi-layers me-2"></i>
            Selected Features ({selectedFeatures.length})
          </Modal.Title>
        </Modal.Header>

        {/* Added filter section with correction level dropdown and 4 react-select components */}
        <div className="border-bottom p-3 bg-light">
          {error && (
            <div
              className="alert alert-danger alert-dismissible fade show"
              role="alert"
            >
              {error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setError(null)}
              ></button>
            </div>
          )}

          <div className="row g-3">
            {/* Administrative Level Selects */}
            <div className="col-md-3">
              <label className="select-label">Division</label>
              <Select
                className="react-select-container"
                classNamePrefix="react-select"
                value={selectedDivision1}
                onChange={handleDivisionChangeModal}
                options={divisions1}
                onInputChange={handleDivisionSearch}
                isSearchable
                placeholder="Select Division"
                noOptionsMessage={() => "No division found"}
                styles={customSelectStyles}
              />
            </div>

            {
              //correctionLevel?.value === "2" ||
              (correctionLevel?.value === "3" ||
                correctionLevel?.value === "4" ||
                correctionLevel?.value === "5" ||
                correctionLevel?.value === "6" ||
                correctionLevel?.value === "7" ||
                correctionLevel?.value === "8") && (
                <div className="col-md-3">
                  <label className="select-label">District</label>
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    value={selectedDistrict1}
                    onChange={handleDistrictChangeModal}
                    options={districts1}
                    //onInputChange={handleDistrictSearch}
                    isSearchable
                    placeholder={
                      selectedDivision1
                        ? "Select District"
                        : "Select division first"
                    }
                    isDisabled={!selectedDivision1}
                    noOptionsMessage={() =>
                      selectedDivision1
                        ? "No district found"
                        : "Please select division first"
                    }
                    styles={customSelectStyles}
                  />
                </div>
              )
            }

            {
              //correctionLevel?.value === "3" ||
              //correctionLevel?.value === "4" ||
              (correctionLevel?.value === "5" ||
                correctionLevel?.value === "6" ||
                correctionLevel?.value === "7" ||
                correctionLevel?.value === "8") && (
                <div className="col-md-3">
                  <label className="select-label">Upazila</label>
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    value={selectedUpazila1}
                    onChange={handleUpazilaChangeModal}
                    options={upazilas1}
                    onInputChange={handleUpazilaSearch}
                    isSearchable
                    placeholder={
                      selectedDistrict1
                        ? "Select Upazila"
                        : "Select district first"
                    }
                    isDisabled={!selectedDistrict1}
                    noOptionsMessage={() =>
                      selectedDistrict1
                        ? "No upazila found"
                        : "Please select district first"
                    }
                    styles={customSelectStyles}
                  />
                </div>
              )
            }
            {
              //correctionLevel?.value === "4" ||
              //correctionLevel?.value === "5" ||
              // correctionLevel?.value === "6" ||
              (correctionLevel?.value === "7" ||
                correctionLevel?.value === "8") && (
                <div className="col-md-3">
                  <label className="select-label">Union</label>
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    value={selectedUnion1}
                    onChange={handleUnionChangeModal}
                    options={unions1}
                    onInputChange={handleUnionSearch}
                    isSearchable
                    placeholder={
                      selectedUpazila1 ? "Select Union" : "Select upazila first"
                    }
                    isDisabled={!selectedUpazila1}
                    noOptionsMessage={() =>
                      selectedUpazila1
                        ? "No union found"
                        : "Please select upazila first"
                    }
                    styles={customSelectStyles}
                  />
                </div>
              )
            }

            {
              //correctionLevel?.value === "4" ||
              //correctionLevel?.value === "5" ||
              // correctionLevel?.value === "6" ||
              //correctionLevel?.value === "7" ||
              correctionLevel?.value === "8" && (
                <div className="col-md-3">
                  <label className="select-label">Mauza</label>
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    value={selectedMauza1}
                    onChange={handleMouzaChangeModal}
                    options={mauzas1}
                    onInputChange={handleMouzaSearch}
                    isSearchable
                    placeholder={
                      selectedUpazila1 ? "Select Mauza" : "Select mauza first"
                    }
                    isDisabled={!selectedUpazila1}
                    noOptionsMessage={() =>
                      selectedUpazila1
                        ? "No mauza found"
                        : "Please select union first"
                    }
                    styles={customSelectStyles}
                  />
                </div>
              )
            }

            <div className="col-12 mt-2 d-flex gap-2">
              <button
                className="btn btn-primary btn-sm"
                onClick={handleUpdateAllFeatures}
                disabled={loading || selectedFeatures.length === 0}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-1"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-arrow-up-circle me-1"></i> Update
                    Selected
                  </>
                )}
              </button>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={applyReset}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise me-1"></i> Reset
              </button>
            </div>

            <div className="col-12">
              <small className="text-muted">
                Select correction level and administrative areas, then click
                "Update Selected" to apply changes to {selectedFeatures.length}{" "}
                selected feature(s)
              </small>
            </div>
          </div>
        </div>

        <Modal.Body>
          {selectedFeatures.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Action</th>
                    {Object.keys(selectedFeatures[0])
                      .filter((key) => key !== "graphic")
                      .map((key, idx) => (
                        <th key={idx}>
                          {key.replace(/_/g, " ").toUpperCase()}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {selectedFeatures.map((f, idx) => (
                    <tr key={idx} className="fade-in">
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => {
                            setEditingFeature(f.graphic);
                            setFormData(f);
                            setEditModal(true);
                          }}
                        >
                          <i className="bi bi-pencil-square"></i> Edit
                        </button>
                      </td>
                      {Object.keys(f)
                        .filter((key) => key !== "graphic")
                        .map((key, colIdx) => (
                          <td key={colIdx}>{f[key]}</td>
                        ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-4">
              <i className="bi bi-info-circle display-4 text-muted mb-3"></i>
              <p className="text-muted">No features selected</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* GeoCode Management Page */}

      <Modal
        show={showNewGeoCodeAddModal}
        onHide={() => setShowNewGeoCodeAddModal(false)}
        size="lg"
        className="feature-modal"
      >
        <Modal.Header closeButton className="bg-gradient bg-light">
          <Modal.Title>
            <i className="bi bi-layers me-2"></i>
            Manage Geo-Code
          </Modal.Title>
        </Modal.Header>

        {/* Added filter section with correction level dropdown and 4 react-select components */}
        <div className="border-bottom p-3 bg-light">
          {error && (
            <div
              className="alert alert-danger alert-dismissible fade show"
              role="alert"
            >
              {error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setError(null)}
              ></button>
            </div>
          )}

          <div className="row g-3">
            {/* Administrative Level Selects */}
            <div className="col-md-3">
              <label className="select-label">Division</label>
              <Select
                className="react-select-container"
                classNamePrefix="react-select"
                value={selectedDivision1}
                onChange={handleDivisionChangeModal}
                options={divisions1}
                onInputChange={handleDivisionSearch}
                isSearchable
                placeholder="Select Division"
                noOptionsMessage={() => "No division found"}
                styles={customSelectStyles}
              />
            </div>

            {(correctionLevel?.value === "2" ||
              correctionLevel?.value === "3" ||
              correctionLevel?.value === "4" ||
              correctionLevel?.value === "5" ||
              correctionLevel?.value === "6" ||
              correctionLevel?.value === "7" ||
              correctionLevel?.value === "8") && (
              <div className="col-md-3">
                <label className="select-label">District</label>
                <Select
                  className="react-select-container"
                  classNamePrefix="react-select"
                  value={selectedDistrict1}
                  onChange={handleDistrictChangeModal}
                  options={districts1}
                  //onInputChange={handleDistrictSearch}
                  isSearchable
                  placeholder={
                    selectedDivision1
                      ? "Select District"
                      : "Select division first"
                  }
                  isDisabled={!selectedDivision1}
                  noOptionsMessage={() =>
                    selectedDivision1
                      ? "No district found"
                      : "Please select division first"
                  }
                  styles={customSelectStyles}
                />
              </div>
            )}

            {/* City Corporation field - shown for City Corporation level and higher */}

            {(correctionLevel?.value === "3" ||
              correctionLevel?.value === "4" ||
              correctionLevel?.value === "5" ||
              correctionLevel?.value === "6" ||
              correctionLevel?.value === "7" ||
              correctionLevel?.value === "8") && (
              <div className="col-md-3">
                <label className="select-label">City Corporations</label>
                <Select
                  className="react-select-container"
                  classNamePrefix="react-select"
                  value={selectedCityCorporation1}
                  onChange={handleCityCorporationChangeModal}
                  options={cityCorporations1}
                  //onInputChange={handleDistrictSearch}
                  //isSearchable
                  //placeholder={
                  //  selectedDistrict1 ? "Select City" : "Select district first"
                  //}
                  noOptionsMessage={() => "No City Corporation found"}
                  //isDisabled={!selectedDistrict1}
                  styles={customSelectStyles}
                />
              </div>
            )}

            {(correctionLevel?.value === "4" ||
              correctionLevel?.value === "5" ||
              correctionLevel?.value === "6" ||
              correctionLevel?.value === "7" ||
              correctionLevel?.value === "8") && (
              <div className="col-md-3">
                <label className="select-label">Upazila</label>
                <Select
                  className="react-select-container"
                  classNamePrefix="react-select"
                  value={selectedUpazila1}
                  onChange={handleUpazilaChangeModal}
                  options={upazilas1}
                  //onInputChange={handleUpazilaSearch}
                  isSearchable
                  placeholder={
                    selectedDistrict1
                      ? "Select Upazila"
                      : "Select district first"
                  }
                  isDisabled={!selectedDistrict1}
                  noOptionsMessage={() =>
                    selectedDistrict1
                      ? "No upazila found"
                      : "Please select district first"
                  }
                  styles={customSelectStyles}
                />
              </div>
            )}

            {(correctionLevel?.value === "5" ||
              correctionLevel?.value === "6" ||
              correctionLevel?.value === "7" ||
              correctionLevel?.value === "8") && (
              <div className="col-md-3">
                <label className="select-label">Municipality</label>
                <Select
                  className="react-select-container"
                  classNamePrefix="react-select"
                  value={selectedMunicipality1}
                  onChange={handleMunicipalityChangeModal}
                  options={municipalities1}
                  //onInputChange={handleUpazilaSearch}
                  isSearchable
                  placeholder={
                    selectedUpazila1
                      ? "Select Municipality"
                      : "Select upazila first"
                  }
                  isDisabled={!selectedUpazila1}
                  noOptionsMessage={() =>
                    selectedUpazila1
                      ? "No upazila found"
                      : "Please select district first"
                  }
                  styles={customSelectStyles}
                />
              </div>
            )}

            {(correctionLevel?.value === "6" ||
              correctionLevel?.value === "7" ||
              correctionLevel?.value === "8") && (
              <div className="col-md-3">
                <label className="select-label">Union</label>
                <Select
                  className="react-select-container"
                  classNamePrefix="react-select"
                  value={selectedUnion1}
                  onChange={handleUnionChangeModal}
                  options={unions1}
                  onInputChange={handleUnionSearch}
                  isSearchable
                  placeholder={
                    selectedUpazila1 ? "Select Union" : "Select upazila first"
                  }
                  isDisabled={!selectedUpazila1}
                  noOptionsMessage={() =>
                    selectedUpazila1
                      ? "No union found"
                      : "Please select upazila first"
                  }
                  styles={customSelectStyles}
                />
              </div>
            )}

            {
              //correctionLevel?.value === "4" ||
              //correctionLevel?.value === "5" ||
              //correctionLevel?.value === "6" ||
              (correctionLevel?.value === "7" ||
                correctionLevel?.value === "8") && (
                <div className="col-md-3">
                  <label className="select-label">Mauza</label>
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    value={selectedMauza1}
                    onChange={handleMouzaChangeModal}
                    options={mauzas1}
                    onInputChange={handleMouzaSearch}
                    isSearchable
                    placeholder={
                      selectedUpazila1 ? "Select Mauza" : "Select mauza first"
                    }
                    isDisabled={!selectedUpazila1}
                    noOptionsMessage={() =>
                      selectedUpazila1
                        ? "No mauza found"
                        : "Please select union first"
                    }
                    styles={customSelectStyles}
                  />
                </div>
              )
            }

            <div className="col-md-3 d-flex align-items-end">
              <div className="btn-group w-100">
                <button
                  className="btn btn-outline-danger btn-md form-btn"
                  onClick={handleDeleteGeoCode}
                >
                  Delete
                </button>
                {/* <button className="btn btn-outline-success btn-md form-btn">
                  Edit
                </button> */}
              </div>
            </div>
          </div>
        </div>

        <Modal.Body>
          <div className="container-fluid">
            <div className="row g-4">
              {/* New Name */}
              <div className="col-md-4">
                <label className="form-label fw-semibold">New Name</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Enter new name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>

              {/* Check Geo Code Button */}

              <div className="col-md-4 d-flex align-items-end justify-content-center">
                <button
                  className="btn btn-outline-primary btn-lg w-100"
                  onClick={() => handleCheckGeoCode(newName)}
                  disabled={checking}
                >
                  {checking ? "Checking..." : "🔍 Check Geo-Code"}
                </button>
              </div>

              {/* Suggested Geo Code */}
              <div className="col-md-4">
                <label className="form-label fw-semibold">
                  Suggested Geo-Code
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg bg-light"
                  placeholder="input from range"
                  value={newGeoCode}
                  onChange={(e) => setNewGeoCode(e.target.value)} // inline handler
                  //readOnly
                />
                {/* {geoCode} */}
              </div>

              {/* Divider */}
              <div className="col-12">
                <hr />
              </div>

              {/* Submit Button */}
              <div className="col-12 text-end">
                <button
                  className="btn btn-success btn-lg px-5"
                  onClick={handleAddGeoCode} // <-- function added here
                >
                  ✅ Submit
                </button>
              </div>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowNewGeoCodeAddModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Feature Modal */}
      <Modal
        show={editModal}
        onHide={() => setEditModal(false)}
        size="md"
        // backdrop="static"
        // centered
        //className="fade-in"
        className="feature-modal"
      >
        <Modal.Header closeButton className="bg-gradient bg-primary text-white">
          <Modal.Title>
            <i className="bi bi-pencil-square me-2"></i>
            Edit Feature
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {editingFeature &&
              Object.keys(editingFeature.attributes)
                .filter((field) => field !== "graphic")
                .map((field) => (
                  <Form.Group className="mb-3" controlId={field} key={field}>
                    <Form.Label className="fw-bold">
                      {field.replace(/_/g, " ").toUpperCase()}
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={formData[field] || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, [field]: e.target.value })
                      }
                      className="shadow-sm"
                    />
                  </Form.Group>
                ))}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setEditModal(false)}
          >
            Cancel
          </Button>
          <Button variant="success" onClick={handleSave} className="px-4">
            <i className="bi bi-check-circle me-2"></i>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};
export default GeocodeManagement;

// src/pages/GeocodeAddNew.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import Select from "react-select";
import "../../styles/App.css";
import "../../styles/showNotification.css";
import { useNotification } from '../../hooks/useNotification';
import Header from "./layouts/GeoManagementHeader";
import Footer from "./layouts/GeoManagementFooter";

import {
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  Divider,
  IconButton,
} from "@mui/material";
import Modal from "@mui/material/Modal";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import AddLocationIcon from "@mui/icons-material/AddLocation";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import ListIcon from "@mui/icons-material/List";

import styles from "../../styles/addNewGeocode.css?inline";
import CreateGeocodeModal from "../../components/CreateGeocodeModal";

// Define global URL constant
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const ExistingGeocodesModal = ({ open, onClose, onSelect, suggestions, levelName, isLoading }) => {
  const needsScroll = suggestions.length > 7;
  
  const handleClose = () => {
    onClose();
  };
  
  const handleSelect = (geocode) => {
    onSelect(geocode);
    onClose();
  };
  
  // Function to extract only the relevant part of the geocode based on level
  const getDisplayGeocode = (geocode, levelName) => {
    if (!geocode) return '';
    
    // Based on the level, extract only the relevant part
    switch (levelName?.toLowerCase()) {
      case 'division':
        // Division: show full geocode (e.g., "1")
        return geocode;
      case 'district':
        // District: show only the district part (last 2 digits of division+district)
        // e.g., if geocode is "10", show "10" (it's already district-level)
        return geocode;
      case 'city corporation':
        // City Corporation: show only the city corporation part
        return geocode;
      case 'upazila':
        // Upazila: show only the upazila part (last 2 digits after district)
        // e.g., if geocode is "1010", show "10" (upazila code)
        if (geocode.length >= 4) {
          return geocode.slice(-2);
        }
        return geocode;
      case 'municipality':
        // Municipality: show only the municipality part (last 2 digits after upazila)
        if (geocode.length >= 6) {
          return geocode.slice(-2);
        }
        return geocode;
      case 'union':
        // Union: show only the union part (last 3 digits after upazila)
        if (geocode.length >= 7) {
          return geocode.slice(-3);
        }
        return geocode;
      case 'mauza':
        // Mauza: show only the mauza part (last 3 digits after union)
        if (geocode.length >= 10) {
          return geocode.slice(-3);
        }
        return geocode;
      case 'village':
        // Village: show only the village part (last 4 digits after mouza)
        if (geocode.length >= 14) {
          return geocode.slice(-4);
        }
        return geocode;
      default:
        return geocode;
    }
  };
  
  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="existing-geocodes-modal"
      aria-describedby="modal-to-show-existing-geocodes"
    >
      <Paper
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          maxWidth: 600,
          maxHeight: '80vh',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          overflow: 'hidden',
        }}
      >
        <div style={{
          padding: '20px 24px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
            Existing {levelName} Geocodes
          </Typography>
          <IconButton onClick={handleClose} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </div>
        
        <div style={{
          padding: '24px',
          overflowY: needsScroll ? 'auto' : 'visible',
          maxHeight: 'calc(80vh - 120px)',
        }}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>Loading geocodes...</Typography>
            </div>
          ) : suggestions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Typography variant="body1" color="textSecondary">
                No existing {levelName} geocodes found.
              </Typography>
            </div>
          ) : (
            <>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Found {suggestions.length} existing {levelName} geocode{suggestions.length !== 1 ? 's' : ''}
              </Typography>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {suggestions.map((suggestion, index) => (
                  <Card
                    key={index}
                    variant="outlined"
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'translateX(4px)',
                        boxShadow: 2,
                        borderColor: '#667eea',
                      },
                    }}
                    onClick={() => handleSelect(suggestion.geocode)}
                  >
                    <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                            {suggestion.name}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Geocode: {getDisplayGeocode(suggestion.geocode, levelName)}
                          </Typography>
                        </div>
                        <AddLocationIcon sx={{ color: '#667eea', opacity: 0.6 }} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
        
        <Divider />
        <div style={{
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'flex-end',
          backgroundColor: '#f5f5f5',
        }}>
        </div>
      </Paper>
    </Modal>
  );
};

// Configuration for each creation level with proper hierarchy
const LEVEL_CONFIG = {
  1: {
    name: "Division",
    parentFields: [],
    requiredParents: [],
    nameField: "newDivisionName",
    nameSetter: "setNewDivisionName",
    endpoint: "/api/create/division/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: null,
    requiresParentSelection: false,
    apiDataMap: (data, state) => ({
      division_name_en: data.newDivisionName,
      division_name_bn: data.newDivisionName,
    }),
    checkDataMap: (data, state) => ({
      level: "1",
      new_name: data.newDivisionName,
      parent_geo_codes: {},
    }),
  },
  2: {
    name: "District",
    parentFields: ["division"],
    requiredParents: ["division"],
    nameField: "newDistrictName",
    nameSetter: "setNewDistrictName",
    endpoint: "/api/create/district/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) =>
      state.selectedDivision && loadDistricts(state.selectedDivision.value),
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_name_en: data.newDistrictName,
      district_name_bn: data.newDistrictName,
    }),
    checkDataMap: (data, state) => ({
      level: "2",
      new_name: data.newDistrictName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
      },
    }),
  },
  3: {
    name: "City Corporation",
    parentFields: ["division", "district"],
    requiredParents: ["division", "district"],
    nameField: "newCityCorporationName",
    nameSetter: "setNewCityCorporationName",
    endpoint: "/api/create/city-corporation/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) =>
      state.selectedDistrict &&
      loadCityCorporations(state.selectedDistrict.value),
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_geo_code: state.selectedDistrict.value,
      city_corporation_name_en: data.newCityCorporationName,
      city_corporation_name_bn: data.newCityCorporationName,
    }),
    checkDataMap: (data, state) => ({
      level: "3",
      new_name: data.newCityCorporationName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
        district: state.selectedDistrict?.value,
      },
    }),
  },
  4: {
    name: "Upazila",
    parentFields: ["division", "district", "cityCorporation"],
    requiredParents: ["division", "district"], // City Corporation is optional
    nameField: "newUpazilaName",
    nameSetter: "setNewUpazilaName",
    endpoint: "/api/create/upazila/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) => {
      if (state.selectedCityCorporation) {
        return loadUpazilas(state.selectedCityCorporation.value);
      } else if (state.selectedDistrict) {
        return loadUpazilas(state.selectedDistrict.value);
      }
    },
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_geo_code: state.selectedDistrict.value,
      ...(state.selectedCityCorporation && { city_corporation_geo_code: state.selectedCityCorporation.value }),
      upazila_name_en: data.newUpazilaName,
      upazila_name_bn: data.newUpazilaName,
    }),
    checkDataMap: (data, state) => ({
      level: "4",
      new_name: data.newUpazilaName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
        district: state.selectedDistrict?.value,
        ...(state.selectedCityCorporation && { city_corporation: state.selectedCityCorporation?.value }),
      },
    }),
  },
  5: {
    name: "Municipality",
    parentFields: ["division", "district", "cityCorporation", "upazila"],
    requiredParents: ["division", "district", "upazila"], // City Corporation is optional
    nameField: "newMunicipalityName",
    nameSetter: "setNewMunicipalityName",
    endpoint: "/api/create/municipality/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) => {
      if (state.selectedUpazila) {
        return loadMunicipalities(state.selectedUpazila.value);
      } else if (state.selectedCityCorporation) {
        return loadMunicipalities(state.selectedCityCorporation.value);
      }
    },
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_geo_code: state.selectedDistrict.value,
      upazila_geo_code: state.selectedUpazila.value,
      ...(state.selectedCityCorporation && { city_corporation_geo_code: state.selectedCityCorporation.value }),
      municipality_name_en: data.newMunicipalityName,
      municipality_name_bn: data.newMunicipalityName,
    }),
    checkDataMap: (data, state) => ({
      level: "5",
      new_name: data.newMunicipalityName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
        district: state.selectedDistrict?.value,
        upazila: state.selectedUpazila?.value,
        ...(state.selectedCityCorporation && { city_corporation: state.selectedCityCorporation?.value }),
      },
    }),
  },
  6: {
    name: "Union",
    parentFields: ["division", "district", "cityCorporation", "upazila", "municipality"],
    requiredParents: ["division", "district", "upazila"], // City Corporation and Municipality are optional, but need either upazila OR city corporation
    nameField: "newUnionName",
    nameSetter: "setNewUnionName",
    endpoint: "/api/create/union/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) => {
      if (state.selectedMunicipality) {
        return loadUnions(state.selectedMunicipality.value);
      } else if (state.selectedUpazila) {
        return loadUnions(state.selectedUpazila.value);
      } else if (state.selectedCityCorporation) {
        return loadUnions(state.selectedCityCorporation.value);
      }
    },
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_geo_code: state.selectedDistrict.value,
      upazila_geo_code: state.selectedUpazila?.value || "",
      ...(state.selectedCityCorporation && { city_corporation_geo_code: state.selectedCityCorporation.value }),
      ...(state.selectedMunicipality && { municipality_geo_code: state.selectedMunicipality.value }),
      union_name_en: data.newUnionName,
      union_name_bn: data.newUnionName,
    }),
    checkDataMap: (data, state) => ({
      level: "6",
      new_name: data.newUnionName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
        district: state.selectedDistrict?.value,
        upazila: state.selectedUpazila?.value,
        ...(state.selectedCityCorporation && { city_corporation: state.selectedCityCorporation?.value }),
        ...(state.selectedMunicipality && { municipality: state.selectedMunicipality?.value }),
      },
    }),
  },
  7: {
    name: "Mauza",
    parentFields: ["division", "district", "cityCorporation", "upazila", "municipality", "union"],
    requiredParents: ["division", "district", "union"], // Need union as parent
    nameField: "newMouzaName",
    nameSetter: "setNewMouzaName",
    endpoint: "/api/create/mouza/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) =>
      state.selectedUnion && loadMouzas(state.selectedUnion.value),
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_geo_code: state.selectedDistrict.value,
      upazila_geo_code: state.selectedUpazila?.value || "",
      union_geo_code: state.selectedUnion.value,
      ...(state.selectedCityCorporation && { city_corporation_geo_code: state.selectedCityCorporation.value }),
      ...(state.selectedMunicipality && { municipality_geo_code: state.selectedMunicipality.value }),
      mouza_name_en: data.newMouzaName,
      mouza_name_bn: data.newMouzaName,
      jl_no: "",
    }),
    checkDataMap: (data, state) => ({
      level: "7",
      new_name: data.newMouzaName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
        district: state.selectedDistrict?.value,
        upazila: state.selectedUpazila?.value,
        union: state.selectedUnion?.value,
        ...(state.selectedCityCorporation && { city_corporation: state.selectedCityCorporation?.value }),
        ...(state.selectedMunicipality && { municipality: state.selectedMunicipality?.value }),
      },
    }),
  },
  8: {
    name: "Village",
    parentFields: ["division", "district", "cityCorporation", "upazila", "municipality", "union", "mouza"],
    requiredParents: ["division", "district", "mouza"], // Need mouza as parent
    nameField: "newVillageName",
    nameSetter: "setNewVillageName",
    endpoint: "/api/create/village/",
    checkEndpoint: "/api/suggest-geocode/",
    loadParent: (state) =>
      state.selectedMouza && loadVillages(state.selectedMouza.value),
    requiresParentSelection: true,
    apiDataMap: (data, state) => ({
      division_geo_code: state.selectedDivision.value,
      district_geo_code: state.selectedDistrict.value,
      upazila_geo_code: state.selectedUpazila?.value || "",
      union_geo_code: state.selectedUnion?.value || "",
      mouza_geo_code: state.selectedMouza.value,
      ...(state.selectedCityCorporation && { city_corporation_geo_code: state.selectedCityCorporation.value }),
      ...(state.selectedMunicipality && { municipality_geo_code: state.selectedMunicipality.value }),
      village_name_en: data.newVillageName,
      village_name_bn: data.newVillageName,
      rmo: "",
    }),
    checkDataMap: (data, state) => ({
      level: "8",
      new_name: data.newVillageName,
      parent_geo_codes: {
        division: state.selectedDivision?.value,
        district: state.selectedDistrict?.value,
        upazila: state.selectedUpazila?.value,
        union: state.selectedUnion?.value,
        mouza: state.selectedMouza?.value,
        ...(state.selectedCityCorporation && { city_corporation: state.selectedCityCorporation?.value }),
        ...(state.selectedMunicipality && { municipality: state.selectedMunicipality?.value }),
      },
    }),
  },
};

function GeocodeAddNew() {
  const creationLevelOptions = useMemo(
    () => [
      { value: "1", label: "Division" },
      { value: "2", label: "District" },
      { value: "3", label: "City Corporation" },
      { value: "4", label: "Upazila/Thana" },
      { value: "5", label: "Municipality" },
      { value: "6", label: "Union/Ward" },
      { value: "7", label: "Mauza" },
      { value: "8", label: "Village/Moholla" },
    ],
    [],
  );

  // State for dropdown options
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [cityCorporations, setCityCorporations] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [municipalities, setMunicipalities] = useState([]);
  const [unions, setUnions] = useState([]);
  const [mouzas, setMouzas] = useState([]);
  const [villages, setVillages] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLevelForModal, setSelectedLevelForModal] = useState(null);
  const notification = useNotification();

  const [modalData, setModalData] = useState({
    newName: "",
    suggestedGeocode: "",
    isManualInput: false,
    manualGeocode: "",
  });

  // Selected values state
  const [selectedCreationLevel, setSelectedCreationLevel] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedCityCorporation, setSelectedCityCorporation] = useState(null);
  const [selectedUpazila, setSelectedUpazila] = useState(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState(null);
  const [selectedUnion, setSelectedUnion] = useState(null);
  const [selectedMouza, setSelectedMouza] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);

  // New name fields
  const [newDivisionName, setNewDivisionName] = useState("");
  const [newDistrictName, setNewDistrictName] = useState("");
  const [newCityCorporationName, setNewCityCorporationName] = useState("");
  const [newUpazilaName, setNewUpazilaName] = useState("");
  const [newMunicipalityName, setNewMunicipalityName] = useState("");
  const [newUnionName, setNewUnionName] = useState("");
  const [newMouzaName, setNewMouzaName] = useState("");
  const [newVillageName, setNewVillageName] = useState("");

  const [suggestedGeocode, setSuggestedGeocode] = useState("");
  const [manualGeocode, setManualGeocode] = useState("");
  const [isManualInput, setIsManualInput] = useState(false);
  const [showSuggestionListButton, setShowSuggestionListButton] = useState(false);
  const [suggestionList, setSuggestionList] = useState([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [existingGeocodesModalOpen, setExistingGeocodesModalOpen] = useState(false);
  const [existingGeocodes, setExistingGeocodes] = useState([]);
  const [isLoadingExistingGeocodes, setIsLoadingExistingGeocodes] = useState(false);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [loading, setLoading] = useState({
    divisions: true,
    districts: false,
    cityCorporations: false,
    upazilas: false,
    municipalities: false,
    unions: false,
    mouzas: false,
    villages: false,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  // Helper function to get all state values
  const getStateValues = useCallback(
    () => ({
      selectedDivision,
      selectedDistrict,
      selectedCityCorporation,
      selectedUpazila,
      selectedMunicipality,
      selectedUnion,
      selectedMouza,
      selectedVillage,
      newDivisionName,
      newDistrictName,
      newCityCorporationName,
      newUpazilaName,
      newMunicipalityName,
      newUnionName,
      newMouzaName,
      newVillageName,
    }),
    [
      selectedDivision,
      selectedDistrict,
      selectedCityCorporation,
      selectedUpazila,
      selectedMunicipality,
      selectedUnion,
      selectedMouza,
      selectedVillage,
      newDivisionName,
      newDistrictName,
      newCityCorporationName,
      newUpazilaName,
      newMunicipalityName,
      newUnionName,
      newMouzaName,
      newVillageName,
    ],
  );

  // Load divisions on component mount
  useEffect(() => {
    loadDivisions();
  }, []);

  // Load districts 
  useEffect(() => {
    if (selectedDivision) {
      loadDistricts(selectedDivision.value);
      resetDependentFields(["district", "cityCorporation", "upazila", "municipality", "union", "mouza", "village"]);
    }
  }, [selectedDivision]);

  // Load city corporations 
  useEffect(() => {
    if (selectedDistrict) {
      loadCityCorporations(selectedDistrict.value);
      resetDependentFields(["cityCorporation", "upazila", "municipality", "union", "mouza", "village"]);
    }
  }, [selectedDistrict]);

  // Load upazilas 
  useEffect(() => {
    if (selectedCityCorporation && selectedDistrict) {
      console.log("Loading upazilas for city corporation:", selectedCityCorporation.value);
      if (selectedCityCorporation.value === "outer_city_corporation") {
        loadUpazilasOuterCityCorporation(selectedDistrict.value);
      } else {
        loadUpazilasByCityCorporation(selectedCityCorporation.value);
      }
      resetDependentFields(["upazila", "municipality", "union", "mouza", "village"]);
    }
  }, [selectedCityCorporation]);

  // Load municipalities 
  useEffect(() => {
    if (selectedUpazila) {
      if (selectedUpazila) {
        loadMunicipalities(selectedUpazila.value);
      } 
      resetDependentFields(["municipality", "union", "mouza", "village"]);
    }
  }, [selectedUpazila]);

  // Load unions 
  useEffect(() => {
      if (selectedMunicipality && selectedUpazila) {
        if (selectedMunicipality.value === "outer_municipality") {
          loadUnionsByOuterMunicipality(selectedUpazila.value);
        } else {
          loadUnionsByMunicipality(selectedMunicipality.value);
        }
      }
      resetDependentFields(["union", "mouza", "village"]);

  }, [selectedMunicipality]);

  // Load mouzas
  useEffect(() => {
    if (selectedUnion) {
      loadMouzas(selectedUnion.value);
      resetDependentFields(["mouza", "village"]);
    }
  }, [selectedUnion]);

  // Load villages 
  useEffect(() => {
    if (selectedMouza) {
      loadVillages(selectedMouza.value);
      resetDependentFields(["village"]);
    }
  }, [selectedMouza]);

  // Reset creation level specific fields
  useEffect(() => {
    if (selectedCreationLevel) {
      setSelectedDistrict(null);
      setNewDivisionName("");
      setNewDistrictName("");
      setNewCityCorporationName("");
      setNewUpazilaName("");
      setNewMunicipalityName("");
      setNewUnionName("");
      setNewMouzaName("");
      setNewVillageName("");
      setSuggestedGeocode("");
      setManualGeocode("");
      setIsManualInput(false);
      setShowSuggestionListButton(false);
      setSuggestionList([]);
    }
  }, [selectedCreationLevel]);

  // Effect to open modal when selectedLevelForModal is set
  useEffect(() => {
    if (selectedLevelForModal) {
      const config = LEVEL_CONFIG[selectedLevelForModal.value];
      const state = getStateValues();
      const currentName = state[config.nameField] || "";

      setModalData({
        newName: currentName,
        suggestedGeocode: suggestedGeocode,
        isManualInput: isManualInput,
        manualGeocode: manualGeocode,
      });

      setModalOpen(true);
    }
  }, [
    selectedLevelForModal,
    getStateValues,
    suggestedGeocode,
    isManualInput,
    manualGeocode,
  ]);

  const resetDependentFields = (fields) => {
    if (fields.includes("district")) {
      setSelectedDistrict(null);
      setDistricts([]);
      setNewDistrictName("");
    }
    if (fields.includes("cityCorporation")) {
      setSelectedCityCorporation(null);
      setCityCorporations([]);
      setNewCityCorporationName("");
    }
    if (fields.includes("upazila")) {
      setSelectedUpazila(null);
      setUpazilas([]);
      setNewUpazilaName("");
    }
    if (fields.includes("municipality")) {
      setSelectedMunicipality(null);
      setMunicipalities([]);
      setNewMunicipalityName("");
    }
    if (fields.includes("union")) {
      setSelectedUnion(null);
      setUnions([]);
      setNewUnionName("");
    }
    if (fields.includes("mouza")) {
      setSelectedMouza(null);
      setMouzas([]);
      setNewMouzaName("");
    }
    if (fields.includes("village")) {
      setSelectedVillage(null);
      setVillages([]);
      setNewVillageName("");
    }
    setSuggestedGeocode("");
    setManualGeocode("");
    setIsManualInput(false);
    setShowSuggestionListButton(false);
    setSuggestionList([]);
  };

  // API Functions
  const loadDivisions = async () => {
    setLoading((prev) => ({ ...prev, divisions: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/divisions/`);
      const data = await response.json();
      const options = data.map((div) => ({
        value: div.div_geo_code,
        label: `${div.div_name_en} (${div.div_code})`,
        code: div.div_code,
      }));
      setDivisions(options);
    } catch (error) {
      console.error("Error loading divisions:", error);
      notification.error("Error loading Divisions. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, divisions: false }));
    }
  };

  const loadDistricts = async (divisionGeoCode) => {
    setLoading((prev) => ({ ...prev, districts: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/districts/?division_geo_code=${divisionGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((dist) => ({
        value: dist.dist_geo_code,
        label: `${dist.dist_name_en} (${dist.dist_code})`,
      }));
      setDistricts(options);
    } catch (error) {
      console.error("Error loading districts:", error);
      notification.error("Error loading Districts. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, districts: false }));
    }
  };

  const loadCityCorporations = async (districtGeoCode) => {
    setLoading((prev) => ({ ...prev, cityCorporations: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/city-corporations/?district_geo_code=${districtGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((cityCorp) => ({
        value: cityCorp.city_geo_code,
        label: `${cityCorp.city_name_en} (${cityCorp.city_code})`,
      }));
      setCityCorporations(options);
    } catch (error) {
      console.error("Error loading city corporations:", error);
      notification.error("Error loading City Corporations. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, cityCorporations: false }));
    }
  };

  const loadUpazilas = async (districtGeoCode) => {
    setLoading((prev) => ({ ...prev, upazilas: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/upazilas/?district_geo_code=${districtGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((upa) => ({
        value: upa.upz_geo_code,
        label: `${upa.upz_name_en} (${upa.upz_code})`,
      }));
      setUpazilas(options);
    } catch (error) {
      console.error("Error loading upazilas:", error);
      notification.error("Error loading Upazilas. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, upazilas: false }));
    }
  };

  const loadUpazilasByCityCorporation = async (cityCorporationGeoCode) => {
    setLoading((prev) => ({ ...prev, upazilas: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/upazilas-by-city-corporation/?city_corporation_geo_code=${cityCorporationGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((upa) => ({
        value: upa.upz_geo_code,
        label: `${upa.upz_name_en} (${upa.upz_code})`,
      }));
      setUpazilas(options);
    } catch (error) {
      console.error("Error loading upazilas by city corporation:", error);
      notification.error("Error loading Upazilas. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, upazilas: false }));
    }
  };

  const loadUpazilasOuterCityCorporation = async (districtGeoCode) => {
    setLoading((prev) => ({ ...prev, upazilas: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/upazilas-by-outer-city-corporation/?district_geo_code=${districtGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((upa) => ({
        value: upa.upz_geo_code,
        label: `${upa.upz_name_en} (${upa.upz_code})`,
      }));
      setUpazilas(options);
    } catch (error) {
      console.error("Error loading upazilas for outer city corporation:", error);
      notification.error("Error loading Upazilas. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, upazilas: false }));
    }
  };

  const loadMunicipalities = async (upazilaGeoCode) => {
    setLoading((prev) => ({ ...prev, municipalities: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/municipalities/?upazila_geo_code=${upazilaGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((mun) => ({
        value: mun.mun_geo_code,
        label: `${mun.mun_name_en} (${mun.mun_code})`,
      }));
      setMunicipalities(options);
    } catch (error) {
      console.error("Error loading municipalities:", error);
      notification.error("Error loading Municipalities. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, municipalities: false }));
    }
  };

  const loadUnions = async (upazilaGeoCode) => {
    setLoading((prev) => ({ ...prev, unions: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/unions/?upazila_geo_code=${upazilaGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((union) => ({
        value: union.uni_geo_code,
        label: `${union.uni_name_en} (${union.uni_code})`,
      }));
      setUnions(options);
    } catch (error) {
      console.error("Error loading unions:", error);
      notification.error("Error loading Unions. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, unions: false }));
    }
  };

  const loadUnionsByMunicipality = async (municipalityGeoCode) => {
    setLoading((prev) => ({ ...prev, unions: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/unions-by-municipality/?municipality_geo_code=${municipalityGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((union) => ({
        value: union.uni_geo_code,
        label: `${union.uni_name_en} (${union.uni_code})`,
      }));
      setUnions(options);
    }
    catch (error) {
      console.error("Error loading unions by municipality:", error);
      notification.error("Error loading Unions. Please try again.");
    }
    finally {
      setLoading((prev) => ({ ...prev, unions: false }));
    }
  };

  const loadUnionsByOuterMunicipality = async (upazilaGeoCode) => {
    setLoading((prev) => ({ ...prev, unions: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/unions-by-outer-municipality/?upazila_geo_code=${upazilaGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((union) => ({
        value: union.uni_geo_code,
        label: `${union.uni_name_en} (${union.uni_code})`,
      }));
      setUnions(options);
    }    catch (error) {
      console.error("Error loading unions by outer municipality:", error);
      notification.error("Error loading Unions. Please try again.");
    }
    finally {
      setLoading((prev) => ({ ...prev, unions: false }));
    }
  };

  const loadMouzas = async (unionGeoCode) => {
    setLoading((prev) => ({ ...prev, mouzas: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/mouzas/?union_geo_code=${unionGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((mouza) => ({
        value: mouza.muz_geo_code,
        label: `${mouza.muz_name_en} (${mouza.muz_code})`,
      }));
      setMouzas(options);
    } catch (error) {
      console.error("Error loading mouzas:", error);
      notification.error("Error loading Mouzas. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, mouzas: false }));
    }
  };

  const loadVillages = async (mouzaGeoCode) => {
    setLoading((prev) => ({ ...prev, villages: true }));
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/villages/?mouza_geo_code=${mouzaGeoCode}`,
      );
      const data = await response.json();
      const options = data.map((village) => ({
        value: village.vilg_geo_code,
        label: `${village.vilg_name_en} (${village.vilg_code})`,
      }));
      setVillages(options);
    } catch (error) {
      console.error("Error loading villages:", error);
      notification.error("Error loading Villages. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, villages: false }));
    }
  };

  const handleShowExistingGeocodes = async () => {
    if (!selectedCreationLevel) return;

    const level = selectedCreationLevel.value;
    const config = LEVEL_CONFIG[level];
    if (!config) return;

    const state = getStateValues();
    const nameValue = state[config.nameField];

    if (!nameValue?.trim()) {
      showSnackbar(`Please enter ${config.name} Name`, "error");
      return;
    }

    for (const parent of config.requiredParents) {
      const parentValue =
        state[`selected${parent.charAt(0).toUpperCase() + parent.slice(1)}`];
      if (!parentValue) {
        showSnackbar(`Please select ${parent}`, "error");
        return;
      }
    }

    setIsLoadingExistingGeocodes(true);
    setExistingGeocodes([]);

    try {
      const parentGeoCodes = {};

      if (state.selectedDivision) {
        parentGeoCodes.division = state.selectedDivision.value;
      }
      if (state.selectedDistrict) {
        parentGeoCodes.district = state.selectedDistrict.value;
      }
      if (state.selectedCityCorporation) {
        parentGeoCodes.city_corporation = state.selectedCityCorporation.value;
      }
      if (state.selectedUpazila) {
        parentGeoCodes.upazila = state.selectedUpazila.value;
      }
      if (state.selectedMunicipality) {
        parentGeoCodes.municipality = state.selectedMunicipality.value;
      }
      if (state.selectedUnion) {
        parentGeoCodes.union = state.selectedUnion.value;
      }
      if (state.selectedMouza) {
        parentGeoCodes.mouza = state.selectedMouza.value;
      }

      const requestData = {
        level: level,
        parent_geo_codes: parentGeoCodes,
      };

      const response = await fetch(`${API_BASE_URL}/api/show-existing-geocode-for-manual/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.suggestions) {
        setExistingGeocodes(result.suggestions);
        setExistingGeocodesModalOpen(true);
        showSnackbar(`Found ${result.suggestions.length} existing geocodes`, "success");
      } else {
        notification.error(result.message || "No existing geocodes found");
      }
    } catch (error) {
      console.error("Error fetching existing geocodes:", error);
      notification.error("Server error! Please try again.");
    } finally {
      setIsLoadingExistingGeocodes(false);
    }
  };

  const handleManualInputClick = () => {
    setIsManualInput(true);
    setSuggestedGeocode("");
    setShowSuggestionListButton(true);
  };

  const handleCheckGeocode = async (level) => {
    setIsManualInput(false);
    setManualGeocode("");
    setShowSuggestionListButton(false);
    setSuggestionList([]);

    const config = LEVEL_CONFIG[level];
    if (!config) return;

    const state = getStateValues();
    const nameValue = state[config.nameField];

    if (!nameValue?.trim()) {
      showSnackbar(`Please enter ${config.name} Name`, "error");
      return;
    }

    for (const parent of config.requiredParents) {
      const parentValue =
        state[`selected${parent.charAt(0).toUpperCase() + parent.slice(1)}`];
      if (!parentValue) {
        showSnackbar(`Please select ${parent}`, "error");
        return;
      }
    }

    setIsChecking(true);
    setSuggestedGeocode("");

    try {
      const parentGeoCodes = {};

      if (state.selectedDivision) {
        parentGeoCodes.division = state.selectedDivision.value;
      }
      if (state.selectedDistrict) {
        parentGeoCodes.district = state.selectedDistrict.value;
      }
      if (state.selectedCityCorporation) {
        parentGeoCodes.city_corporation = state.selectedCityCorporation.value;
      }
      if (state.selectedUpazila) {
        parentGeoCodes.upazila = state.selectedUpazila.value;
      }
      if (state.selectedMunicipality) {
        parentGeoCodes.municipality = state.selectedMunicipality.value;
      }
      if (state.selectedUnion) {
        parentGeoCodes.union = state.selectedUnion.value;
      }
      if (state.selectedMouza) {
        parentGeoCodes.mouza = state.selectedMouza.value;
      }

      const requestData = {
        level: level,
        new_name: nameValue.trim(),
        parent_geo_codes: parentGeoCodes,
      };

      const response = await fetch(`${API_BASE_URL}/api/suggest-geocode/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Extract only the relevant part of the geocode based on level
        const fullGeocode = result.suggested_geocode;
        let displayGeocode = fullGeocode;
        
        // Function to extract respective part based on level
        const getRespectiveGeocode = (geocode, levelValue) => {
          if (!geocode) return '';
          
          switch (parseInt(levelValue)) {
            case 1: // Division
              return geocode;
            case 2: // District
              return geocode;
            case 3: // City Corporation
              return geocode;
            case 4: // Upazila
              // Show only last 2 digits
              if (geocode.length >= 4) return geocode.slice(-2);
              return geocode;
            case 5: // Municipality
              // Show only last 2 digits
              if (geocode.length >= 6) return geocode.slice(-2);
              return geocode;
            case 6: // Union
              // Show only last 3 digits
              if (geocode.length >= 7) return geocode.slice(-3);
              return geocode;
            case 7: // Mauza
              // Show only last 3 digits
              if (geocode.length >= 10) return geocode.slice(-3);
              return geocode;
            case 8: // Village
              // Show only last 4 digits
              if (geocode.length >= 14) return geocode.slice(-4);
              return geocode;
            default:
              return geocode;
          }
        };
        
        displayGeocode = getRespectiveGeocode(fullGeocode, level);
        
        setSuggestedGeocode(displayGeocode);
        showSnackbar(
          `Suggested Geocode: ${displayGeocode}`,
          "success",
        );

        if (result.insert_position !== undefined) {
          console.log(
            `Will be inserted at position: ${result.insert_position}`,
          );
        }
      } else {
        notification.error(result.message || "Geocode check failed. Please try again.");
      }
    } catch (error) {
      console.error("Error checking geocode:", error);
      notification.error("Server error! Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  const handleCreateNew = async (level) => {
    const config = LEVEL_CONFIG[level];
    if (!config) return;

    const state = getStateValues();
    const nameValue = state[config.nameField];

    if (!nameValue?.trim()) {
      showSnackbar(`Please enter ${config.name} Name`, "error");
      return;
    }

    for (const parent of config.requiredParents) {
      const parentValue =
        state[`selected${parent.charAt(0).toUpperCase() + parent.slice(1)}`];
      if (!parentValue) {
        showSnackbar(`Please select ${parent}`, "error");
        return;
      }
    }

    const geocodeToUse = isManualInput ? manualGeocode : suggestedGeocode;
    if (!geocodeToUse?.trim()) {
      showSnackbar(
        `Please provide ${isManualInput ? "Manual Geocode" : "Suggested Geocode"}`,
        "error",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // For non-manual input, we need to reconstruct the full geocode
      let finalGeocode = geocodeToUse;
      
      if (!isManualInput) {
        // Reconstruct full geocode based on level
        const reconstructFullGeocode = (partialGeocode, levelValue, state) => {
          switch (parseInt(levelValue)) {
            case 1: // Division
              return partialGeocode;
            case 2: // District
              // District should be 2 digits, but ensure it's combined with division
              if (state.selectedDivision && partialGeocode.length === 2) {
                return state.selectedDivision.value + partialGeocode;
              }
              return partialGeocode;
            case 3: // City Corporation
              return partialGeocode;
            case 4: // Upazila
              // Upazila: division(1-2) + district(2) + upazila(2)
              if (state.selectedDivision && state.selectedDistrict && partialGeocode.length === 2) {
                return state.selectedDivision.value + state.selectedDistrict.value + partialGeocode;
              }
              return partialGeocode;
            case 5: // Municipality
              // Municipality: division + district + upazila(2) + municipality(2)
              if (state.selectedDivision && state.selectedDistrict && state.selectedUpazila && partialGeocode.length === 2) {
                const upazilaFull = state.selectedUpazila.value;
                const upazilaPart = upazilaFull.slice(-2);
                return state.selectedDivision.value + state.selectedDistrict.value + upazilaPart + partialGeocode;
              }
              return partialGeocode;
            case 6: // Union
              // Union: division + district + upazila(2) + union(3)
              if (state.selectedDivision && state.selectedDistrict && state.selectedUpazila && partialGeocode.length === 3) {
                const upazilaFull = state.selectedUpazila.value;
                const upazilaPart = upazilaFull.slice(-2);
                return state.selectedDivision.value + state.selectedDistrict.value + upazilaPart + partialGeocode;
              }
              return partialGeocode;
            case 7: // Mauza
              // Mauza: division + district + upazila(2) + union(3) + mauza(3)
              if (state.selectedDivision && state.selectedDistrict && state.selectedUpazila && state.selectedUnion && partialGeocode.length === 3) {
                const upazilaFull = state.selectedUpazila.value;
                const upazilaPart = upazilaFull.slice(-2);
                const unionFull = state.selectedUnion.value;
                const unionPart = unionFull.slice(-3);
                return state.selectedDivision.value + state.selectedDistrict.value + upazilaPart + unionPart + partialGeocode;
              }
              return partialGeocode;
            case 8: // Village
              // Village: division + district + upazila(2) + union(3) + mouza(3) + village(4)
              if (state.selectedDivision && state.selectedDistrict && state.selectedUpazila && state.selectedUnion && state.selectedMouza && partialGeocode.length === 4) {
                const upazilaFull = state.selectedUpazila.value;
                const upazilaPart = upazilaFull.slice(-2);
                const unionFull = state.selectedUnion.value;
                const unionPart = unionFull.slice(-3);
                const mouzaFull = state.selectedMouza.value;
                const mouzaPart = mouzaFull.slice(-3);
                return state.selectedDivision.value + state.selectedDistrict.value + upazilaPart + unionPart + mouzaPart + partialGeocode;
              }
              return partialGeocode;
            default:
              return partialGeocode;
          }
        };
        
        finalGeocode = reconstructFullGeocode(geocodeToUse, level, state);
      }

      const submitData = {
        ...config.apiDataMap(state, state),
        geocode: finalGeocode,
      };

      const response = await fetch(`${API_BASE_URL}/api/create-geocode`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        notification.success(`${config.name} created successfully`);
        
        switch (level) {
          case "1":
            setNewDivisionName("");
            break;
          case "2":
            setNewDistrictName("");
            break;
          case "3":
            setNewCityCorporationName("");
            break;
          case "4":
            setNewUpazilaName("");
            break;
          case "5":
            setNewMunicipalityName("");
            break;
          case "6":
            setNewUnionName("");
            break;
          case "7":
            setNewMouzaName("");
            break;
          case "8":
            setNewVillageName("");
            break;
        }

        setSuggestedGeocode("");
        setManualGeocode("");
        setIsManualInput(false);
        setShowSuggestionListButton(false);
        setSuggestionList([]);

        if (config.loadParent) {
          config.loadParent(state);
        }
      } else {
        notification.error(result.message || "Failed to create");
      }
    } catch (error) {
      console.error("Error creating geocode:", error);
      notification.error("Server error! Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSelectedCreationLevel(null);
    setSelectedDivision(null);
    setSelectedDistrict(null);
    setSelectedCityCorporation(null);
    setSelectedUpazila(null);
    setSelectedMunicipality(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);

    setNewDivisionName("");
    setNewDistrictName("");
    setNewCityCorporationName("");
    setNewUpazilaName("");
    setNewMunicipalityName("");
    setNewUnionName("");
    setNewMouzaName("");
    setNewVillageName("");
    setSuggestedGeocode("");
    setManualGeocode("");
    setIsManualInput(false);
    setShowSuggestionListButton(false);
    setSuggestionList([]);

    setDistricts([]);
    setCityCorporations([]);
    setUpazilas([]);
    setMunicipalities([]);
    setUnions([]);
    setMouzas([]);
    setVillages([]);
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Helper function to check if a field should be shown based on creation level
  const shouldShowField = (fieldName) => {
    if (!selectedCreationLevel) return false;

    const level = parseInt(selectedCreationLevel.value);

    switch (fieldName) {
      case "division":
        return true;
      case "divisionSelect":
        return level !== 1;
      case "district":
        return level >= 2;
      case "districtSelect":
        return level >= 2 && level !== 2;
      case "cityCorporation":
        // Show City Corporation selection for: Upazila(4), Municipality(5), Union(6), Mauza(7), Village(8)
        return level >= 4 && level <= 8;
      case "upazila":
        // Show Upazila selection for: Municipality(5), Union(6), Mauza(7), Village(8)
        return level >= 5 && level <= 8;
      case "municipality":
        // Show Municipality selection for: Union(6), Mauza(7), Village(8)
        return level >= 6 && level <= 8;
      case "union":
        // Show Union selection for: Mauza(7), Village(8)
        return level >= 7 && level <= 8;
      case "mouza":
        // Show Mouza selection for: Village(8)
        return level === 8;
      default:
        return false;
    }
  };

  const renderCreateButton = (level) => {
    if (selectedCreationLevel?.value !== level) return null;

    const config = LEVEL_CONFIG[level];
    const state = getStateValues();

    let isDisabled = isSubmitting || isChecking;

    const nameValue = state[config.nameField];
    isDisabled = isDisabled || !nameValue?.trim();

    for (const parent of config.requiredParents) {
      const parentValue =
        state[`selected${parent.charAt(0).toUpperCase() + parent.slice(1)}`];
      if (!parentValue) {
        isDisabled = true;
        break;
      }
    }

    const geocodeProvided = isManualInput
      ? manualGeocode?.trim()
      : suggestedGeocode?.trim();
    isDisabled = isDisabled || !geocodeProvided;

    const handleOpenModal = () => {
      setSelectedLevelForModal(selectedCreationLevel);
    };

    return (
      <Button
        variant="contained"
        startIcon={<AddLocationIcon />}
        onClick={handleOpenModal}
        disabled={isDisabled}
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          "&:hover": {
            background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
          },
        }}
      >
        {isSubmitting ? "Creating..." : `Create New ${config.name}`}
      </Button>
    );
  };

  const renderGeocodeField = () => {
    if (isManualInput) {
      return (
        <div className="form-group" style={{ flex: 1 }}>
          <label htmlFor="manualGeocode">
            Manually Input Geocode <span className="required-asterisk">*</span>
          </label>
          <TextField
            id="manualGeocode"
            fullWidth
            value={manualGeocode}
            onChange={(e) => setManualGeocode(e.target.value)}
            placeholder="Enter Geocode Manually"
            variant="outlined"
            size="small"
            required
          />
        </div>
      );
    } else {
      return (
        <div className="form-group" style={{ flex: 1 }}>
          <label htmlFor="suggestedGeocode">Suggested New Geocode</label>
          <TextField
            id="suggestedGeocode"
            fullWidth
            value={suggestedGeocode}
            placeholder="Suggested Geocode will appear here"
            variant="outlined"
            size="small"
            disabled
            InputProps={{
              readOnly: true,
            }}
          />
        </div>
      );
    }
  };

  const renderSuggestionListButton = () => {
    if (!isManualInput || !showSuggestionListButton) return null;

    const config = selectedCreationLevel ? LEVEL_CONFIG[selectedCreationLevel.value] : null;
    const state = getStateValues();
    const nameValue = config ? state[config.nameField] : "";
    
    let isDisabled = !nameValue?.trim();
    
    if (config) {
      for (const parent of config.requiredParents) {
        const parentValue =
          state[`selected${parent.charAt(0).toUpperCase() + parent.slice(1)}`];
        if (!parentValue) {
          isDisabled = true;
          break;
        }
      }
    }

    const buttonText = selectedCreationLevel 
      ? `Existing ${selectedCreationLevel.label} Geocodes`
      : "Show Existing Geocodes";

    return (
      <div className="form-group">
        <Button
          variant="outlined"
          color="info"
          onClick={handleShowExistingGeocodes}
          disabled={isDisabled || isLoadingExistingGeocodes}
          startIcon={isLoadingExistingGeocodes ? <CircularProgress size={20} /> : <ListIcon />}
          sx={{ height: "40px", marginTop: "29px" }}
        >
          {isLoadingExistingGeocodes ? "Loading..." : buttonText}
        </Button>
      </div>
    );
  };

  const renderSuggestionList = () => {
    if (!isManualInput || !showSuggestionListButton || suggestionList.length === 0) return null;

    return (
      <div className="form-row-4" style={{ marginTop: "10px" }}>
        <div className="form-group" style={{ width: "100%" }}>
          <label htmlFor="suggestionSelect">Select from Suggestions:</label>
          <Select
            id="suggestionSelect"
            options={suggestionList.map(suggestion => ({
              value: suggestion.geocode,
              label: `${suggestion.geocode} - ${suggestion.name || ""}`
            }))}
            onChange={(selected) => {
              if (selected) {
                setManualGeocode(selected.value);
                showSnackbar(`Selected geocode: ${selected.value}`, "info");
              }
            }}
            placeholder="Select a suggested geocode..."
            isClearable
            className="react-select-container"
            classNamePrefix="react-select"
          />
        </div>
      </div>
    );
  };

  const handleModalCreate = async (level, formData, responseData) => {
    try {
      notification.success(`${level.label} created successfully`);

      const state = getStateValues();
      const config = LEVEL_CONFIG[level.value];

      if (config) {
        switch (level.value) {
          case "1":
            await loadDivisions();
            break;
          case "2":
            if (state.selectedDivision) {
              await loadDistricts(state.selectedDivision.value);
            }
            break;
          case "3":
            if (state.selectedDistrict) {
              await loadCityCorporations(state.selectedDistrict.value);
            }
            break;
          case "4":
            if (state.selectedCityCorporation) {
              await loadUpazilas(state.selectedCityCorporation.value);
            } else if (state.selectedDistrict) {
              await loadUpazilas(state.selectedDistrict.value);
            }
            break;
          case "5":
            if (state.selectedUpazila) {
              await loadMunicipalities(state.selectedUpazila.value);
            } else if (state.selectedCityCorporation) {
              await loadMunicipalities(state.selectedCityCorporation.value);
            }
            break;
          case "6":
            if (state.selectedMunicipality) {
              await loadUnions(state.selectedMunicipality.value);
            } else if (state.selectedUpazila) {
              await loadUnions(state.selectedUpazila.value);
            } else if (state.selectedCityCorporation) {
              await loadUnions(state.selectedCityCorporation.value);
            }
            break;
          case "7":
            if (state.selectedUnion) {
              await loadMouzas(state.selectedUnion.value);
            }
            break;
          case "8":
            if (state.selectedMouza) {
              await loadVillages(state.selectedMouza.value);
            }
            break;
        }
      }

      switch (level.value) {
        case "1":
          setNewDivisionName("");
          break;
        case "2":
          setNewDistrictName("");
          break;
        case "3":
          setNewCityCorporationName("");
          break;
        case "4":
          setNewUpazilaName("");
          break;
        case "5":
          setNewMunicipalityName("");
          break;
        case "6":
          setNewUnionName("");
          break;
        case "7":
          setNewMouzaName("");
          break;
        case "8":
          setNewVillageName("");
          break;
      }

      setSuggestedGeocode("");
      setManualGeocode("");
      setIsManualInput(false);
      setShowSuggestionListButton(false);
      setSuggestionList([]);

      return responseData;
    } catch (error) {
      console.error("Error in modal creation:", error);
      showSnackbar(error.message || "Creation failed", "error");
      throw error;
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedLevelForModal(null);
    setModalData({
      newName: "",
      suggestedGeocode: "",
      isManualInput: false,
      manualGeocode: "",
    });
  };

  useEffect(() => {
    document.title = "Add New Geocode";
  }, []);

  return (
    <div className="home-container">
      <style>{styles}</style>

      <Header />

      <main className="main-content">
        <div className="geocode-container">
          <div className="geocode-header">
            <h1>Add New Geocode</h1>
          </div>

          <form className="address-form">
            {/* Row 1: Creation Level, Division, District */}
            <div className="form-row-4">
              <div className="form-group">
                <label htmlFor="creationLevel">
                  Creation Level <span className="required-asterisk">*</span>
                </label>
                <Select
                  id="creationLevel"
                  value={selectedCreationLevel}
                  onChange={setSelectedCreationLevel}
                  options={creationLevelOptions}
                  placeholder="Select Creation Level..."
                  isClearable
                  required
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {shouldShowField("division") && shouldShowField("divisionSelect") && (
                <div className="form-group">
                  <label htmlFor="division">
                    Select Division{" "}
                    <span className="required-asterisk">*</span>
                  </label>
                  <Select
                    id="division"
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    options={divisions}
                    isLoading={loading.divisions}
                    placeholder="Select Division..."
                    isClearable
                    required
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

              {shouldShowField("district") && shouldShowField("districtSelect") && (
                <div className="form-group">
                  <label htmlFor="district">
                    Select District{" "}
                    <span className="required-asterisk">*</span>
                  </label>
                  <Select
                    id="district"
                    value={selectedDistrict}
                    onChange={setSelectedDistrict}
                    options={districts}
                    isLoading={loading.districts}
                    placeholder={
                      selectedDivision
                        ? "Select District..."
                        : "Select Division First"
                    }
                    isClearable
                    isDisabled={!selectedDivision}
                    required
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

              {shouldShowField("cityCorporation") && (
                <div className="form-group">
                  <label htmlFor="cityCorporation">
                    Select City Corporation
                  </label>
                  <Select
                    id="cityCorporation"
                    value={selectedCityCorporation}
                    onChange={setSelectedCityCorporation}
                    options={[
                      ...cityCorporations,
                      { value: "outer_city_corporation", label: "Outer City Corporation (00)" },
                    ]}
                    isLoading={loading.cityCorporations}
                    placeholder={
                      selectedDistrict
                        ? "Select City Corporation..."
                        : "Select District First"
                    }
                    isClearable
                    isDisabled={!selectedDistrict}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

            </div>

            {/* City Corporation Selection - Shows for Upazila, Municipality, Union, Mauza, Village */}
            <div className="form-row-4">

              {/* Upazila Selection - Shows for Municipality, Union, Mauza, Village */}
              {shouldShowField("upazila") && (
                <div className="form-group">
                  <label htmlFor="upazila">
                    Select Upazila/Thana{" "}
                    <span className="required-asterisk">*</span>
                  </label>
                  <Select
                    id="upazila"
                    value={selectedUpazila}
                    onChange={setSelectedUpazila}
                    options={upazilas}
                    isLoading={loading.upazilas}
                    placeholder={
                      (selectedCityCorporation || selectedDistrict)
                        ? "Select Upazila..."
                        : "Select City Corporation First"
                    }
                    isClearable
                    isDisabled={!selectedCityCorporation}
                    required
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

              {/* Municipality Selection - Shows for Union, Mauza, Village */}
              {shouldShowField("municipality") && (
                <div className="form-group">
                  <label htmlFor="municipality">
                    Select Municipality
                  </label>
                  <Select
                    id="municipality"
                    value={selectedMunicipality}
                    onChange={setSelectedMunicipality}
                    options={[
                      ...municipalities,
                      { value: "outer_municipality", label: "Outer Municipality (00)" },
                    ]}
                    isLoading={loading.municipalities}
                    placeholder={
                      (selectedUpazila || selectedCityCorporation)
                        ? "Select Municipality..."
                        : "Select Upazila First"
                    }
                    isClearable
                    isDisabled={!selectedUpazila}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

              {/* Union Selection - Shows for Mauza, Village */}
              {shouldShowField("union") && (
                <div className="form-group">
                  <label htmlFor="union">
                    Select Union/Ward{" "}
                    <span className="required-asterisk">*</span>
                  </label>
                  <Select
                    id="union"
                    value={selectedUnion}
                    onChange={setSelectedUnion}
                    options={unions}
                    isLoading={loading.unions}
                    placeholder={
                      (selectedMunicipality || selectedUpazila || selectedCityCorporation)
                        ? "Select Union..."
                        : "Select Municipality First"
                    }
                    isClearable
                    isDisabled={!selectedMunicipality}
                    required
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

              {/* Mouza Selection - Shows for Village */}
              {shouldShowField("mouza") && (
                <div className="form-group">
                  <label htmlFor="mouza">
                    Select Mauza{" "}
                    <span className="required-asterisk">*</span>
                  </label>
                  <Select
                    id="mouza"
                    value={selectedMouza}
                    onChange={setSelectedMouza}
                    options={mouzas}
                    isLoading={loading.mouzas}
                    placeholder={
                      selectedUnion
                        ? "Select Mauza..."
                        : "Select Union First"
                    }
                    isClearable
                    isDisabled={!selectedUnion}
                    required
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
              )}

            </div>

            {/* Dynamic Form Fields for Each Creation Level */}
            
            {/* Division Creation */}
            {selectedCreationLevel?.value === "1" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newDivisionName">
                      New Division Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newDivisionName"
                      fullWidth
                      value={newDivisionName}
                      onChange={(e) => {
                        setNewDivisionName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New Division Name"
                      variant="outlined"
                      size="small"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("1")}
                      disabled={
                        isChecking || isSubmitting || !newDivisionName?.trim()
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking || isSubmitting || !newDivisionName?.trim()
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* District Creation */}
            {selectedCreationLevel?.value === "2" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newDistrictName">
                      New District Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newDistrictName"
                      fullWidth
                      value={newDistrictName}
                      onChange={(e) => {
                        setNewDistrictName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New District Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedDivision}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("2")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newDistrictName?.trim() ||
                        !selectedDivision
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newDistrictName?.trim() ||
                        !selectedDivision
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* City Corporation Creation */}
            {selectedCreationLevel?.value === "3" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newCityCorporationName">
                      New City Corporation Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newCityCorporationName"
                      fullWidth
                      value={newCityCorporationName}
                      onChange={(e) => {
                        setNewCityCorporationName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New City Corporation Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedDistrict}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("3")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newCityCorporationName?.trim() ||
                        !selectedDistrict
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newCityCorporationName?.trim() ||
                        !selectedDistrict
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* Upazila Creation */}
            {selectedCreationLevel?.value === "4" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newUpazilaName">
                      New Upazila/Thana Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newUpazilaName"
                      fullWidth
                      value={newUpazilaName}
                      onChange={(e) => {
                        setNewUpazilaName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New Upazila/Thana Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedDistrict && !selectedCityCorporation}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("4")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newUpazilaName?.trim() ||
                        (!selectedDistrict && !selectedCityCorporation)
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newUpazilaName?.trim() ||
                        (!selectedDistrict && !selectedCityCorporation)
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* Municipality Creation */}
            {selectedCreationLevel?.value === "5" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newMunicipalityName">
                      New Municipality Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newMunicipalityName"
                      fullWidth
                      value={newMunicipalityName}
                      onChange={(e) => {
                        setNewMunicipalityName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New Municipality Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedUpazila && !selectedCityCorporation}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("5")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newMunicipalityName?.trim() ||
                        (!selectedUpazila && !selectedCityCorporation)
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newMunicipalityName?.trim() ||
                        (!selectedUpazila && !selectedCityCorporation)
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* Union Creation */}
            {selectedCreationLevel?.value === "6" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newUnionName">
                      New Union/Ward Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newUnionName"
                      fullWidth
                      value={newUnionName}
                      onChange={(e) => {
                        setNewUnionName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New Union/Ward Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedMunicipality && !selectedUpazila && !selectedCityCorporation}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("6")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newUnionName?.trim() ||
                        (!selectedMunicipality && !selectedUpazila && !selectedCityCorporation)
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newUnionName?.trim() ||
                        (!selectedMunicipality && !selectedUpazila && !selectedCityCorporation)
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* Mauza Creation */}
            {selectedCreationLevel?.value === "7" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newMouzaName">
                      New Mauza Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newMouzaName"
                      fullWidth
                      value={newMouzaName}
                      onChange={(e) => {
                        setNewMouzaName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New Mauza Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedUnion}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("7")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newMouzaName?.trim() ||
                        !selectedUnion
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newMouzaName?.trim() ||
                        !selectedUnion
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* Village Creation */}
            {selectedCreationLevel?.value === "8" && (
              <>
                <div className="form-row-4">
                  <div className="form-group">
                    <label htmlFor="newVillageName">
                      New Village/Moholla Name{" "}
                      <span className="required-asterisk">*</span>
                    </label>
                    <TextField
                      id="newVillageName"
                      fullWidth
                      value={newVillageName}
                      onChange={(e) => {
                        setNewVillageName(e.target.value);
                        setSuggestedGeocode("");
                        setManualGeocode("");
                        setIsManualInput(false);
                        setShowSuggestionListButton(false);
                        setSuggestionList([]);
                      }}
                      placeholder="Enter New Village/Moholla Name"
                      variant="outlined"
                      size="small"
                      required
                      disabled={!selectedMouza}
                    />
                  </div>

                  <div className="form-group">
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => handleCheckGeocode("8")}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newVillageName?.trim() ||
                        !selectedMouza
                      }
                      startIcon={
                        isChecking ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      {isChecking ? "Checking..." : "Check New Geocode"}
                    </Button>
                  </div>

                  <div className="form-group">
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleManualInputClick}
                      disabled={
                        isChecking ||
                        isSubmitting ||
                        !newVillageName?.trim() ||
                        !selectedMouza
                      }
                      startIcon={<EditIcon />}
                      sx={{ height: "40px", marginTop: "29px" }}
                    >
                      Manually Input Geocode
                    </Button>
                  </div>

                  {renderSuggestionListButton()}
                </div>
                <div className="form-row-4">
                  {renderGeocodeField()}
                </div>
                {renderSuggestionList()}
              </>
            )}

            {/* Form Actions */}
            <div
              className="form-actions"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-reset"
              >
                🔄 Reset All Fields
              </button>

              {selectedCreationLevel && (
                <div style={{ display: "flex", gap: "10px" }}>
                  {renderCreateButton(selectedCreationLevel.value)}
                </div>
              )}
            </div>
          </form>

          <CreateGeocodeModal
            open={modalOpen}
            onClose={handleCloseModal}
            creationLevel={selectedLevelForModal}
            onCreate={handleModalCreate}
            parentSelections={{
              division: selectedDivision,
              district: selectedDistrict,
              cityCorporation: selectedCityCorporation,
              upazila: selectedUpazila,
              municipality: selectedMunicipality,
              union: selectedUnion,
              mouza: selectedMouza,
              village: selectedVillage,
            }}
            newName={modalData.newName}
            suggestedGeocode={modalData.suggestedGeocode}
            isManualInput={modalData.isManualInput}
            manualGeocode={modalData.manualGeocode}
          />

          <ExistingGeocodesModal
            open={existingGeocodesModalOpen}
            onClose={() => {
              setExistingGeocodesModalOpen(false);
              setExistingGeocodes([]);
            }}
            onSelect={(selectedGeocode) => {
              if (selectedGeocode) {
                setManualGeocode(selectedGeocode);
                showSnackbar(`Selected geocode: ${selectedGeocode}`, "success");
              }
            }}
            suggestions={existingGeocodes}
            levelName={selectedCreationLevel?.label || ""}
            isLoading={isLoadingExistingGeocodes}
          />
        </div>
      </main>

      <Footer />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }} 
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default GeocodeAddNew;
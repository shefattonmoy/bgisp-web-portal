// src/pages/GeocodeCorrection.jsx
import { useState, useEffect } from 'react';
import Select from 'react-select';
import '../../styles/App.css';
import Header from './layouts/GeoManagementHeader';
import Footer from './layouts/GeoManagementFooter';

import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import { Edit, Delete, Cancel, Visibility } from '@mui/icons-material';
import Modal from '@mui/material/Modal';
import CloseIcon from '@mui/icons-material/Close';

import styles from '../../styles/GeocodeCorrections.css?inline';

// Define global URL constant
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

function GeocodeCorrection() {
  const correctionLevelOptions = [
    { value: '1', label: 'Division' },
    { value: '2', label: 'District' },
    { value: '3', label: 'City Corporation' },
    { value: '4', label: 'Upazila' },
    { value: '5', label: 'Municipality' },
    { value: '6', label: 'Union' },
    { value: '7', label: 'Mauza' },
    { value: '8', label: 'Village' },
  ];

  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [cityCorporations, setCityCorporations] = useState([]);
  const [municipalities, setMunicipalities] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [unions, setUnions] = useState([]);
  const [mouzas, setMouzas] = useState([]);
  const [villages, setVillages] = useState([]);

  const [selectedDivision, setSelectedDivision] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedCityCorporation, setSelectedCityCorporation] = useState(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState(null);
  const [selectedUpazila, setSelectedUpazila] = useState(null);
  const [selectedUnion, setSelectedUnion] = useState(null);
  const [selectedMouza, setSelectedMouza] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [selectedCorrectionLevel, setSelectedCorrectionLevel] = useState(null);

  const [correctionData, setCorrectionData] = useState([]);
  const [correctionFields, setCorrectionFields] = useState([]);
  const [showDataTable, setShowDataTable] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalData, setModalData] = useState({});
  const [modalError, setModalError] = useState('');
  const [selectedRowId, setSelectedRowId] = useState(null);

  const [modalMode, setModalMode] = useState('view');
  const [editFormData, setEditFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [loading, setLoading] = useState({
    divisions: true,
    districts: false,
    cityCorporations: false,
    municipalities: false,
    upazilas: false,
    unions: false,
    mouzas: false,
    villages: false,
    correctionData: false
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Table pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // State to control field visibility
  const [showCityCorporation, setShowCityCorporation] = useState(false);
  const [showMunicipality, setShowMunicipality] = useState(false);
  const [showUpazila, setShowUpazila] = useState(false);
  const [showUnion, setShowUnion] = useState(false);
  const [showMouza, setShowMouza] = useState(false);
  const [showVillage, setShowVillage] = useState(false);

  // Load divisions on component mount
  useEffect(() => {
    loadDivisions();
  }, []);

  // Effect to handle correction level changes
  useEffect(() => {
    if (!selectedCorrectionLevel) {
      setShowCityCorporation(false);
      setShowMunicipality(false);
      setShowUpazila(false);
      setShowUnion(false);
      setShowMouza(false);
      setShowVillage(false);
      return;
    }

    const level = selectedCorrectionLevel.value;

    switch (level) {
      case '1': // Division
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(false);
        setShowUnion(false);
        setShowMouza(false);
        setShowVillage(false);
        break;
      case '2': // District
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(false);
        setShowUnion(false);
        setShowMouza(false);
        setShowVillage(false);
        break;
      case '3': // City Corporation
        setShowCityCorporation(true);
        setShowMunicipality(false);
        setShowUpazila(false);
        setShowUnion(false);
        setShowMouza(false);
        setShowVillage(false);
        break;
      case '4': // Upazila
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(true);
        setShowUnion(false);
        setShowMouza(false);
        setShowVillage(false);
        break;
      case '5': // Municipality
        setShowCityCorporation(false);
        setShowMunicipality(true);
        setShowUpazila(false);
        setShowUnion(false);
        setShowMouza(false);
        setShowVillage(false);
        break;
      case '6': // Union
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(true);
        setShowUnion(true);
        setShowMouza(false);
        setShowVillage(false);
        break;
      case '7': // Mauza
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(true);
        setShowUnion(true);
        setShowMouza(true);
        setShowVillage(false);
        break;
      case '8': // Village
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(true);
        setShowUnion(true);
        setShowMouza(true);
        setShowVillage(true);
        break;
      default:
        setShowCityCorporation(false);
        setShowMunicipality(false);
        setShowUpazila(false);
        setShowUnion(false);
        setShowMouza(false);
        setShowVillage(false);
    }
  }, [selectedCorrectionLevel]);

  // Load districts when division is selected
  useEffect(() => {
    if (selectedDivision) {
      loadDistricts(selectedDivision.value);
    } else {
      setDistricts([]);
      // When division is cleared, reset all dependent fields
      resetAllDependentFields(['district', 'cityCorporation', 'municipality', 'upazila', 'union', 'mouza', 'village']);
    }
  }, [selectedDivision]);

  // Load city corporations and municipalities when district is selected
  useEffect(() => {
    if (selectedDistrict) {
      loadCityCorporations(selectedDistrict.value);
      loadUpazilas(selectedDistrict.value);
    } else {
      setCityCorporations([]);
      setUpazilas([]);
      // When district is cleared, reset all fields below district
      resetAllDependentFields(['cityCorporation', 'municipality', 'upazila', 'union', 'mouza', 'village']);
    }
  }, [selectedDistrict]);

  // Load upazilas when city corporation is selected
  useEffect(() => {
    if (selectedCityCorporation) {
      loadUpazilas(selectedCityCorporation.value);
    } else {
      setUpazilas([]);
      // When city corporation is cleared, reset all fields below city corporation
      resetAllDependentFields(['upazila', 'union', 'mouza', 'village']);
    }
  }, [selectedCityCorporation]);

  // Load upazilas when municipality is selected
  useEffect(() => {
    if (selectedMunicipality) {
      loadUpazilas(selectedMunicipality.value);
    } else {
      setUpazilas([]);
      // When municipality is cleared, reset all fields below municipality
      resetAllDependentFields(['upazila', 'union', 'mouza', 'village']);
    }
  }, [selectedMunicipality]);

  // Load unions when upazila is selected
  useEffect(() => {
    if (selectedUpazila) {
      loadUnions(selectedUpazila.value);
      loadMunicipalities(selectedUpazila.value);
    } else {
      setUnions([]);
      setMunicipalities([]);
      // When upazila is cleared, reset all fields below upazila
      resetAllDependentFields(['union', 'mouza', 'village']);
    }
  }, [selectedUpazila]);

  // Load mouzas when union is selected
  useEffect(() => {
    if (selectedUnion) {
      loadMouzas(selectedUnion.value);
    } else {
      setMouzas([]);
      // When union is cleared, reset all fields below union
      resetAllDependentFields(['mouza', 'village']);
    }
  }, [selectedUnion]);

  // Load villages when mouza is selected
  useEffect(() => {
    if (selectedMouza) {
      loadVillages(selectedMouza.value);
    } else {
      setVillages([]);
      // When mouza is cleared, reset village
      resetAllDependentFields(['village']);
    }
  }, [selectedMouza]);

  // Reset all dependent fields
  const resetAllDependentFields = (fields) => {
    if (fields.includes('district')) {
      setSelectedDistrict(null);
      setDistricts([]);
    }
    if (fields.includes('cityCorporation')) {
      setSelectedCityCorporation(null);
      setCityCorporations([]);
    }
    if (fields.includes('municipality')) {
      setSelectedMunicipality(null);
      setMunicipalities([]);
    }
    if (fields.includes('upazila')) {
      setSelectedUpazila(null);
      setUpazilas([]);
    }
    if (fields.includes('union')) {
      setSelectedUnion(null);
      setUnions([]);
    }
    if (fields.includes('mouza')) {
      setSelectedMouza(null);
      setMouzas([]);
    }
    if (fields.includes('village')) {
      setSelectedVillage(null);
      setVillages([]);
    }

    // Hide data table when fields are reset
    setShowDataTable(false);
    setCorrectionData([]);
  };

  const loadDivisions = async () => {
    setLoading(prev => ({ ...prev, divisions: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/divisions/`);
      const data = await response.json();
      const options = data.map(div => ({
        value: div.div_geo_code,
        label: div.div_name_en,
        code: div.div_code
      }));
      setDivisions(options);
    } catch (error) {
      console.error('Error loading divisions:', error);
      showSnackbar('বিভাগ লোড করতে সমস্যা হয়েছে', 'error');
    } finally {
      setLoading(prev => ({ ...prev, divisions: false }));
    }
  };

  const loadDistricts = async (divisionGeoCode) => {
    setLoading(prev => ({ ...prev, districts: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/districts/?division_geo_code=${divisionGeoCode}`);
      const data = await response.json();
      const options = data.map(dist => ({
        value: dist.dist_geo_code,
        label: dist.dist_name_en,
      }));
      setDistricts(options);
    } catch (error) {
      console.error('Error loading districts:', error);
    } finally {
      setLoading(prev => ({ ...prev, districts: false }));
    }
  };

  const loadCityCorporations = async (districtGeoCode) => {
    setLoading(prev => ({ ...prev, cityCorporations: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/city-corporations/?district_geo_code=${districtGeoCode}`);
      const data = await response.json();
      const options = [
        { value: "all", label: "All City Corporation" },
        ...data.map(cityCorp => ({
          value: cityCorp.city_geo_code,
          label: cityCorp.city_name_en
        }))
      ];
      setCityCorporations(options);
    } catch (error) {
      console.error('Error loading city corporations:', error);
    } finally {
      setLoading(prev => ({ ...prev, cityCorporations: false }));
    }
  };

  const loadUpazilas = async (parentGeoCode) => {
    setLoading(prev => ({ ...prev, upazilas: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/upazilas/?district_geo_code=${parentGeoCode}`);
      const data = await response.json();
      const options = [
        { value: "all", label: "All Upazila" },
        ...data.map(upa => ({
          value: upa.upz_geo_code,
          label: upa.upz_name_en
        }))
      ];
      setUpazilas(options);
    } catch (error) {
      console.error('Error loading upazilas:', error);
    } finally {
      setLoading(prev => ({ ...prev, upazilas: false }));
    }
  };

  const loadMunicipalities = async (upazilaGeoCode) => {
    setLoading(prev => ({ ...prev, municipalities: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/municipalities/?upazila_geo_code=${upazilaGeoCode}`);
      const data = await response.json();
      const options = [
        { value: "all", label: "All Municipality" },
        ...data.map(mun => ({
          value: mun.mun_geo_code,
          label: mun.mun_name_en
        }))
      ];
      setMunicipalities(options);
    } catch (error) {
      console.error('Error loading municipalities:', error);
    } finally {
      setLoading(prev => ({ ...prev, municipalities: false }));
    }
  };

  const loadUnions = async (upazilaGeoCode) => {
    setLoading(prev => ({ ...prev, unions: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/unions/?upazila_geo_code=${upazilaGeoCode}`);
      const data = await response.json();
      const options = [
        { value: "all", label: "All Union" },
        ...data.map(union => ({
          value: union.uni_geo_code,
          label: union.uni_name_en
        }))
      ];
      setUnions(options);
    } catch (error) {
      console.error('Error loading unions:', error);
    } finally {
      setLoading(prev => ({ ...prev, unions: false }));
    }
  };

  const loadMouzas = async (unionGeoCode) => {
    setLoading(prev => ({ ...prev, mouzas: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/mouzas/?union_geo_code=${unionGeoCode}`);
      const data = await response.json();
      const options = [
        { value: "all", label: "All Mauza" },
        ...data.map(mouza => ({
          value: mouza.muz_geo_code,
          label: mouza.muz_name_en
        }))
      ];
      setMouzas(options);
    } catch (error) {
      console.error('Error loading mouzas:', error);
    } finally {
      setLoading(prev => ({ ...prev, mouzas: false }));
    }
  };

  const loadVillages = async (mouzaGeoCode) => {
    setLoading(prev => ({ ...prev, villages: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/villages/?mouza_geo_code=${mouzaGeoCode}`);
      const data = await response.json();
      const options = [
        { value: "all", label: "All Village" },
        ...data.map(village => ({
          value: village.vilg_geo_code,
          label: village.vilg_name_en
        }))
      ];
      setVillages(options);
    } catch (error) {
      console.error('Error loading villages:', error);
    } finally {
      setLoading(prev => ({ ...prev, villages: false }));
    }
  };

  // Function to handle correction data submission
  const handleCorrectionData = async (e) => {
    e?.preventDefault(); // only preventDefault if e exists

    if (!selectedDivision || !selectedDistrict || !selectedCorrectionLevel) {
      showSnackbar('সংশোধন লেভেল, বিভাগ এবং জেলা বাধ্যতামূলক', 'error');
      return;
    }

    try {
      setLoading(prev => ({ ...prev, correctionData: true }));
      setShowDataTable(false);

      const response = await fetch(`${API_BASE_URL}/api/correction-data/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correction_level: selectedCorrectionLevel.value,
          division: selectedDivision?.value || null,
          district: selectedDistrict?.value || null,
          city_corporation: selectedCityCorporation?.value || null,
          municipality: selectedMunicipality?.value || null,
          upazila: selectedUpazila?.value || null,
          union: selectedUnion?.value || null,
          mouza: selectedMouza?.value || null,
          village: selectedVillage?.value || null,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCorrectionData(data.data);
        setCorrectionFields(data.fields);
        setShowDataTable(true);
        setPage(0);
        showSnackbar(`${data.count} টি রেকর্ড পাওয়া গেছে`, 'success');

        // Scroll to table
        setTimeout(() => {
          const tableElement = document.querySelector('.data-table-container');
          tableElement?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        showSnackbar(data.message || 'ডেটা লোড করতে সমস্যা হয়েছে', 'error');
      }
    } catch (error) {
      console.error('Error fetching correction data:', error);
      showSnackbar('সার্ভার ত্রুটি! দয়া করে আবার চেষ্টা করুন', 'error');
    } finally {
      setLoading(prev => ({ ...prev, correctionData: false }));
    }
  };

  // Handle View Details button click
  const handleViewDetails = async (item) => {
    const rowId = item.row_id;

    if (!rowId) {
      showSnackbar('রেকর্ড আইডি পাওয়া যায়নি', 'error');
      return;
    }

    setSelectedRowId(rowId);
    setModalOpen(true);
    setModalLoading(true);
    setModalError('');

    try {
      let endpoint = '';

      // Determine endpoint based on correction level
      switch (selectedCorrectionLevel?.value) {
        case '1':
          endpoint = `${API_BASE_URL}/api/details/divisions/${rowId}/`;
          break;
        case '2':
          endpoint = `${API_BASE_URL}/api/details/districts/${rowId}/`;
          break;
        case '3':
          endpoint = `${API_BASE_URL}/api/details/city-corporations/${rowId}/`;
          break;
        case '4':
          endpoint = `${API_BASE_URL}/api/details/upazilas/${rowId}/`;
          break;
        case '5':
          endpoint = `${API_BASE_URL}/api/details/municipalities/${rowId}/`;
          break;
        case '6':
          endpoint = `${API_BASE_URL}/api/details/unions/${rowId}/`;
          break;
        case '7':
          endpoint = `${API_BASE_URL}/api/details/mouzas/${rowId}/`;
          break;
        case '8':
          endpoint = `${API_BASE_URL}/api/details/villages/${rowId}/`;
          break;
        default:
          throw new Error('সংশোধন লেভেল সেট করা নেই');
      }

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setModalData(data);
    } catch (error) {
      console.error('Error fetching modal data:', error);
      setModalError('ডেটা লোড করতে সমস্যা হয়েছে');
      showSnackbar('বিস্তারিত ডেটা লোড করতে সমস্যা হয়েছে', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  // Add this modal closing function
  const handleCloseModal = () => {
    setModalOpen(false);
    setModalData({});
    setModalError('');
    setModalMode('view');
    setSelectedRowId(null);
    setEditFormData({});
    setIsSubmitting(false);
  };


  // Handle Edit button click
  const handleEdit = async (item) => {
    const rowId = item.row_id;

    if (!rowId) {
      showSnackbar('রেকর্ড আইডি পাওয়া যায়নি', 'error');
      return;
    }

    setSelectedRowId(rowId);
    setModalMode('edit');
    setModalOpen(true);
    setModalLoading(true);
    setModalError('');
    setEditFormData({}); // Reset form data

    try {
      let endpoint = '';

      // Determine endpoint based on correction level
      switch (selectedCorrectionLevel?.value) {
        case '1':
          endpoint = `${API_BASE_URL}/api/edit/divisions/${rowId}/`;
          break;
        case '2':
          endpoint = `${API_BASE_URL}/api/edit/districts/${rowId}/`;
          break;
        case '3':
          endpoint = `${API_BASE_URL}/api/edit/city-corporations/${rowId}/`;
          break;
        case '4':
          endpoint = `${API_BASE_URL}/api/edit/upazilas/${rowId}/`;
          break;
        case '5':
          endpoint = `${API_BASE_URL}/api/edit/municipalities/${rowId}/`;
          break;
        case '6':
          endpoint = `${API_BASE_URL}/api/edit/unions/${rowId}/`;
          break;
        case '7':
          endpoint = `${API_BASE_URL}/api/edit/mouzas/${rowId}/`;
          break;
        case '8':
          endpoint = `${API_BASE_URL}/api/edit/villages/${rowId}/`;
          break;
        default:
          throw new Error('সংশোধন লেভেল সেট করা নেই');
      }

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setModalData(data);
      setEditFormData(data); // Initialize edit form with fetched data
    } catch (error) {
      console.error('Error fetching modal data:', error);
      setModalError('ডেটা লোড করতে সমস্যা হয়েছে');
      showSnackbar('এডিট ডেটা লোড করতে সমস্যা হয়েছে', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  // Add handleInputChange function for edit form
  const handleInputChange = (field, value) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Add handleSaveEdit function
  const handleSaveEdit = async () => {
    if (!selectedRowId) return;

    setIsSubmitting(true);

    try {
      let endpoint = '';

      // Determine endpoint based on correction level
      switch (selectedCorrectionLevel?.value) {
        case '1':
          endpoint = `${API_BASE_URL}/api/save-edit/divisions/${selectedRowId}/`;
          break;
        case '2':
          endpoint = `${API_BASE_URL}/api/save-edit/districts/${selectedRowId}/`;
          break;
        case '3':
          endpoint = `${API_BASE_URL}/api/save-edit/city-corporations/${selectedRowId}/`;
          break;
        case '4':
          endpoint = `${API_BASE_URL}/api/save-edit/upazilas/${selectedRowId}/`;
          break;
        case '5':
          endpoint = `${API_BASE_URL}/api/save-edit/municipalities/${selectedRowId}/`;
          break;
        case '6':
          endpoint = `${API_BASE_URL}/api/save-edit/unions/${selectedRowId}/`;
          break;
        case '7':
          endpoint = `${API_BASE_URL}/api/save-edit/mouzas/${selectedRowId}/`;
          break;
        case '8':
          endpoint = `${API_BASE_URL}/api/save-edit/villages/${selectedRowId}/`;
          break;
        default:
          throw new Error('সংশোধন লেভেল সেট করা নেই');
      }

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editFormData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        showSnackbar('সফলভাবে আপডেট করা হয়েছে', 'success');

        // Update the data in table
        setCorrectionData(prev =>
          prev.map(item =>
            item.row_id === selectedRowId ? { ...item, ...editFormData } : item
          )
        );

        setModalMode('view');
        setModalData(editFormData);
      } else {
        showSnackbar(result.message || 'আপডেট করতে সমস্যা হয়েছে', 'error');
      }
    } catch (error) {
      console.error('Error updating data:', error);
      showSnackbar('আপডেট করতে সমস্যা হয়েছে', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderModalBody = () => {
    if (modalLoading) {
      return (
        <div className="modal-loading">
          <CircularProgress size={50} />
          <p>ডেটা লোড হচ্ছে...</p>
        </div>
      );
    }

    if (modalError) {
      return (
        <div className="modal-error">
          <Alert severity="error">
            {modalError}
          </Alert>
        </div>
      );
    }

    if (modalMode === 'edit') {
      return (
        <div className="modal-edit-form">
          <div className="modal-edit-grid">
            {Object.entries(editFormData).map(([key, value]) => {
              // Skip row_id from being edited
              if (key === 'row_id' || key === 'id') {
                return (
                  <div key={key} className="modal-edit-item read-only">
                    <span className="modal-edit-label">
                      {formatDetailsFieldName(key)}
                    </span>
                    <span className="modal-edit-value">
                      {value || 'খালি'}
                    </span>
                    <input type="hidden" name={key} value={value || ''} />
                  </div>
                );
              }

              return (
                <div key={key} className="modal-edit-item">
                  <label htmlFor={`edit-${key}`} className="modal-edit-label">
                    {formatDetailsFieldName(key)}
                  </label>
                  <input
                    id={`edit-${key}`}
                    type="text"
                    value={editFormData[key] || ''}
                    onChange={(e) => handleInputChange(key, e.target.value)}
                    className="modal-edit-input"
                    disabled={isSubmitting}
                  />
                </div>
              );
            })}
          </div>

          <div className="modal-edit-actions">
            <button
              type="button"
              onClick={() => setModalMode('view')}
              className="btn btn-cancel"
              disabled={isSubmitting}
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="btn btn-save"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <CircularProgress size={20} style={{ marginRight: '8px' }} />
                  সেভ হচ্ছে...
                </>
              ) : 'সেভ করুন'}
            </button>
          </div>
        </div>
      );
    }

    // View mode
    return (
      <div className="modal-data-grid">
        {Object.entries(modalData).map(([key, value]) => (
          <div key={key} className="modal-data-item">
            <span className="modal-data-label">
              {formatDetailsFieldName(key)}
            </span>
            <span className={`modal-data-value ${!value ? 'empty' : ''}`}>
              {value || 'খালি'}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const modalTitle = modalMode === 'edit'
    ? `এডিট করুন - ${selectedCorrectionLevel?.label}`
    : `বিস্তারিত তথ্য - ${selectedCorrectionLevel?.label}`;

  // Handle Delete button click
  const handleDelete = async (item) => {
    if (!selectedCorrectionLevel) return;

    let modelName = '';
    let rowId = undefined;
    let name = '';

    switch (selectedCorrectionLevel.value) {
      case '1':
        modelName = 'divisions';
        rowId = item.row_id;
        name = item.division_name_bng || '';
        break;
      case '2':
        modelName = 'districts';
        rowId = item.row_id;
        name = item.district_name_bng || '';
        break;
      case '3':
        modelName = 'city_corporations';
        rowId = item.row_id;
        name = item.city_corporation_name_bng || '';
        break;
      case '4':
        modelName = 'upazilas';
        rowId = item.row_id;
        name = item.upazila_name_bng || '';
        break;
      case '5':
        modelName = 'municipalities';
        rowId = item.row_id;
        name = item.municipality_name_bng || '';
        break;
      case '6':
        modelName = 'unions';
        rowId = item.row_id;
        name = item.union_name_bng || '';
        break;
      case '7':
        modelName = 'mouzas';
        rowId = item.row_id;
        name = item.mouza_name_bng || '';
        break;
      case '8':
        modelName = 'villages';
        rowId = item.villrow_idage_id;
        name = item.village_name_bng || '';
        break;
    }

    console.log('ITEM:', item);

    if (!rowId) {
      showSnackbar('Record ID not found', 'error');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/delete/${modelName}/${rowId}/`,
        { method: 'DELETE' }
      );

      const result = await response.json();

      if (result.success) {
        showSnackbar(`${name} সফলভাবে মুছে ফেলা হয়েছে`, 'success');

        // Remove from UI table
        setCorrectionData(prev =>
          prev.filter(row => row[getIdFieldName()] !== rowId)
        );

        // Trigger table refresh after deletion
        setTimeout(() => {
          handleCorrectionData();
        }, 500);

        // Reset page to 0 if no data left on current page
        if ((page * rowsPerPage) >= (correctionData.length - 1)) {
          setPage(0);
        }
      } else {
        showSnackbar(result.message || 'ডিলিট করতে সমস্যা হয়েছে', 'error');
      }
    } catch (error) {
      console.error('Delete error:', error);
      showSnackbar('সার্ভার ত্রুটি! ডিলিট হয়নি', 'error');
    }
  };


  const handleReset = () => {
    setSelectedDivision(null);
    setSelectedDistrict(null);
    setSelectedCityCorporation(null);
    setSelectedMunicipality(null);
    setSelectedUpazila(null);
    setSelectedUnion(null);
    setSelectedMouza(null);
    setSelectedVillage(null);
    setSelectedCorrectionLevel(null);

    setDistricts([]);
    setCityCorporations([]);
    setMunicipalities([]);
    setUpazilas([]);
    setUnions([]);
    setMouzas([]);
    setVillages([]);

    setShowCityCorporation(false);
    setShowMunicipality(false);
    setShowUpazila(false);
    setShowUnion(false);
    setShowMouza(false);
    setShowVillage(false);

    setShowDataTable(false);
    setCorrectionData([]);
    setCorrectionFields([]);
    setPage(0);
  };

  const handleCorrectionLevelChange = (option) => {
    setSelectedCorrectionLevel(option);
    setSelectedDivision(null);
    // Reset all dependent fields when correction level changes
    resetAllDependentFields(['district', 'cityCorporation', 'municipality', 'upazila', 'union', 'mouza', 'village']);
    setShowDataTable(false);
    setCorrectionData([]);
  };

  // Handle division change with reset
  const handleDivisionChange = (option) => {
    setSelectedDivision(option);
    // Reset all fields below division
    resetAllDependentFields(['district', 'cityCorporation', 'municipality', 'upazila', 'union', 'mouza', 'village']);
  };

  // Handle district change with reset
  const handleDistrictChange = (option) => {
    setSelectedDistrict(option);
    // Reset all fields below district
    resetAllDependentFields(['cityCorporation', 'municipality', 'upazila', 'union', 'mouza', 'village']);
  };

  // Handle city corporation change with reset
  const handleCityCorporationChange = (option) => {
    setSelectedCityCorporation(option);
    // Reset all fields below city corporation
    resetAllDependentFields(['upazila', 'union', 'mouza', 'village']);
  };

  // Handle upazila change with reset
  const handleUpazilaChange = (option) => {
    setSelectedUpazila(option);
    // Reset all fields below upazila
    resetAllDependentFields(['union', 'mouza', 'village']);
  };

  // Handle municipality change with reset
  const handleMunicipalityChange = (option) => {
    setSelectedMunicipality(option);
    // Reset all fields below municipality
    resetAllDependentFields(['union', 'mouza', 'village']);
  };

  // Handle union change with reset
  const handleUnionChange = (option) => {
    setSelectedUnion(option);
    // Reset all fields below union
    resetAllDependentFields(['mouza', 'village']);
  };

  // Handle mouza change with reset
  const handleMouzaChange = (option) => {
    setSelectedMouza(option);
    // Reset village when mouza changes
    resetAllDependentFields(['village']);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Format field names for display
  const formatFieldName = (field) => {
    const fieldMap = {
      'division_name': 'Division (Eng)',
      'division_name_bn': 'Division (Bng)',
      'district_name': 'District (Eng)',
      'district_name_bn': 'District (Bng)',
      'city_corporation_name': 'City Corp (Eng)',
      'city_corporation_name_bn': 'City Corp (Bng)',
      'upazila_name': 'Upazila (Eng)',
      'upazila_name_bn': 'Upazila (Bng)',
      'status': 'Status',
      'municipality_name': 'Municipality (Eng)',
      'municipality_name_bn': 'Municipality (Bng)',
      'union_name': 'Union (Eng)',
      'union_name_bn': 'Union (Bng)',
      'mouza_name': 'Mauza (Eng)',
      'mouza_name_bn': 'Mauza (Bng)',
      'village_name': 'Village (Eng)',
      'village_name_bn': 'Village (Bng)',
      'land_area': 'Land (Acre)',
      'river_area': 'River (Acre)',
      'forest_area': 'Forest (Acre)',
      'jl_no': 'JL No',
      'rmo': 'RMO',
      'division_id': 'Division ID',
      'city_corporation_id': 'City Corp ID',
      'upazila_id': 'Upazila ID',
      'municipality_id': 'Municipality ID',
      'union_id': 'Union ID',
      'mouza_id': 'Mouza ID',
      'village_id': 'Village ID',
    };

    return fieldMap[field] || field.replace(/_/g, ' ').toUpperCase();
  };

  const formatDetailsFieldName = (field) => {
    const fieldMap = {
      'id': 'ROW ID',
      'zilla_id': 'DISTRICT ID',
    };

    return fieldMap[field] || field.replace(/_/g, ' ').toUpperCase();
  };

  // Get current page data
  const currentPageData = correctionData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Get ID field name based on correction level
  const getIdFieldName = () => {
    switch (selectedCorrectionLevel?.value) {
      case '1': return 'division_id';
      case '2': return 'district_id';
      case '3': return 'city_corporation_id';
      case '4': return 'upazila_id';
      case '5': return 'municipality_id';
      case '6': return 'union_id';
      case '7': return 'mouza_id';
      case '8': return 'village_id';
      default: return 'id';
    }
  };

  useEffect(() => {
    document.title = "Geocode Correction";
  }, []);

  return (
    <div className="home-container">
      {/* Add CSS styles */}
      <style>{styles}</style>

      <Header />

      <main className="main-content">
        <div className="geocode-container">
          <div className="geocode-header">
            <h1>Geocode Correction</h1>
          </div>

          <form onSubmit={handleCorrectionData} className="address-form">
            <div className="form-row-4">
              {/* সংশোধন লেভেল (Correction Level) */}
              <div className="form-group">
                <label htmlFor="correctionLevel">
                  Correction Level <span className="required-asterisk">*</span>
                </label>
                <Select
                  id="correctionLevel"
                  value={selectedCorrectionLevel}
                  onChange={handleCorrectionLevelChange}
                  options={correctionLevelOptions}
                  placeholder="Select Correction Level..."
                  isClearable
                  required
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Division */}
              <div className="form-group">
                <label htmlFor="division">
                  Division <span className="required-asterisk">*</span>
                </label>
                <Select
                  id="division"
                  value={selectedDivision}
                  onChange={handleDivisionChange}
                  options={divisions}
                  isLoading={loading.divisions}
                  placeholder="Select Division..."
                  isClearable
                  required
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* District */}
              <div className="form-group">
                <label htmlFor="district">
                  District <span className="required-asterisk">*</span>
                </label>
                <Select
                  id="district"
                  value={selectedDistrict}
                  onChange={handleDistrictChange}
                  options={districts}
                  isLoading={loading.districts}
                  placeholder={selectedDivision ? "Select District..." : "Select Division First"}
                  isClearable
                  isDisabled={!selectedDivision}
                  required
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Empty column to maintain layout */}
              <div></div>
            </div>

            {/* Row 2: City Corporation, Municipality, Upazila, Union, Mouza, Village - Conditionally shown */}
            <div className="form-row-4">
              {/* City Corporation - Conditionally shown */}
              <div className={`form-group ${!showCityCorporation ? 'hidden' : ''}`}>
                <label htmlFor="cityCorporation">
                  City Corporation
                </label>
                <Select
                  id="cityCorporation"
                  value={selectedCityCorporation}
                  onChange={handleCityCorporationChange}
                  options={cityCorporations}
                  isLoading={loading.cityCorporations}
                  placeholder={selectedDistrict ? "Select City Corporation..." : "Select District First"}
                  isClearable
                  isDisabled={!selectedDistrict}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Upazila/Thana - Conditionally shown */}
              <div className={`form-group ${!(showMunicipality || showUpazila) ? 'hidden' : ''}`}>
                <label htmlFor="upazila">
                  Upazila
                </label>
                <Select
                  id="upazila"
                  value={selectedUpazila}
                  onChange={handleUpazilaChange}
                  options={upazilas}
                  isLoading={loading.upazilas}
                  placeholder={selectedDistrict ? "Select Upazila..." : "Select District First"}
                  isClearable
                  isDisabled={!selectedDistrict}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Municipality - Conditionally shown */}
              <div className={`form-group ${!showMunicipality ? 'hidden' : ''}`}>
                <label htmlFor="municipality">
                  Municipality
                </label>
                <Select
                  id="municipality"
                  value={selectedMunicipality}
                  onChange={handleMunicipalityChange}
                  options={municipalities}
                  isLoading={loading.municipalities}
                  placeholder={selectedDistrict ? "Select Municipality..." : "Select District First"}
                  isClearable
                  isDisabled={!selectedDistrict}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Union/Ward */}
              <div className={`form-group ${!showUnion ? 'hidden' : ''}`}>
                <label htmlFor="union">
                  Union
                </label>
                <Select
                  id="union"
                  value={selectedUnion}
                  onChange={handleUnionChange}
                  options={unions}
                  isLoading={loading.unions}
                  placeholder={selectedUpazila ? "Select Union..." : "Select Upazila First"}
                  isClearable
                  isDisabled={!selectedUpazila}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Mouza */}
              <div className={`form-group ${!showMouza ? 'hidden' : ''}`}>
                <label htmlFor="mouza">
                  Mauza
                </label>
                <Select
                  id="mouza"
                  value={selectedMouza}
                  onChange={handleMouzaChange}
                  options={mouzas}
                  isLoading={loading.mouzas}
                  placeholder={selectedUnion ? "Select Mauza..." : "Select Union First"}
                  isClearable
                  isDisabled={!selectedUnion}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>

              {/* Village */}
              <div className={`form-group ${!showVillage ? 'hidden' : ''}`}>
                <label htmlFor="village">
                  Village
                </label>
                <Select
                  id="village"
                  value={selectedVillage}
                  onChange={setSelectedVillage}
                  options={villages}
                  isLoading={loading.villages}
                  placeholder={selectedMouza ? "Select Village..." : "Select Mauza First"}
                  isClearable
                  isDisabled={!selectedMouza}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-reset"
              >
                🔄 Reset All Fields
              </button>
              <button
                type="submit"
                className="btn btn-submit"
                disabled={!selectedDivision || !selectedDistrict || !selectedCorrectionLevel || loading.correctionData}
              >
                {loading.correctionData ? (
                  <>
                    <CircularProgress size={20} style={{ color: 'white', marginRight: '8px' }} />
                    লোড হচ্ছে...
                  </>
                ) : (
                  '📊 Show Details'
                )}
              </button>
            </div>
          </form>

          {/* Data Table */}
          {showDataTable && (
            <div className="data-table-container">
              <div className="table-header d-none">
                <h3>
                  {selectedCorrectionLevel?.label} ডেটা
                  {selectedCityCorporation && selectedCityCorporation.value !== 'all' && ` - ${selectedCityCorporation.label}`}
                  {selectedMunicipality && selectedMunicipality.value !== 'all' && ` - ${selectedMunicipality.label}`}
                </h3>
                <div className="table-info">
                  <div className="records-count">
                    মোট রেকর্ড: {correctionData.length}
                  </div>
                </div>
              </div>

              <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="correction data table">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Sl No</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>ID</TableCell>
                      {correctionFields.map((field, index) => (
                        <TableCell key={index} sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>
                          {formatFieldName(field)}
                        </TableCell>
                      ))}
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {currentPageData.length > 0 ? (
                      currentPageData.map((item, index) => (
                        <TableRow key={index} hover>
                          <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                          <TableCell>
                            <Chip
                              label={item[getIdFieldName()] || item.row_id || 'N/A'}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          </TableCell>
                          {correctionFields.map((field, fieldIndex) => (
                            <TableCell key={fieldIndex}>
                              {item[field] || <span style={{ color: '#999', fontStyle: 'italic' }}>Empty</span>}
                            </TableCell>
                          ))}
                          <TableCell>
                            <div className="action-buttons">
                              <Tooltip title="বিস্তারিত দেখুন">
                                <IconButton
                                  onClick={() => handleViewDetails(item)}
                                  size="small"
                                  className="view-btn"
                                  sx={{
                                    backgroundColor: '#4CAF50 !important',
                                    color: 'white !important',
                                    '&:hover': { backgroundColor: '#388E3C !important' }
                                  }}
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="আপডেট করুন">
                                <IconButton
                                  onClick={() => handleEdit(item)}
                                  size="small"
                                  className="edit-btn"
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="মুছুন">
                                <IconButton
                                  onClick={() => handleDelete(item)}
                                  size="small"
                                  className="delete-btn"
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={correctionFields.length + 3} align="center">
                          <div className="no-data">
                            <Cancel className="no-data-icon" />
                            <p>Data Not Found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {correctionData.length > 0 && (
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  component="div"
                  count={correctionData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  labelRowsPerPage="Records per page:"
                  labelDisplayedRows={({ from, to, count }) =>
                    `${from}-${to} Total ${count} in the record`
                  }
                />
              )}
            </div>
          )}


          {/* Details Modal */}
          <Modal
            open={modalOpen}
            onClose={handleCloseModal}
            aria-labelledby="details-modal-title"
            aria-describedby="details-modal-description"
          >
            <div className="modal-overlay">
              <div className="modal-container">
                <div className="modal-header">
                  <h3 id="details-modal-title">
                    {modalTitle}
                  </h3>
                  <button
                    onClick={handleCloseModal}
                    className="close-btn"
                    aria-label="বন্ধ করুন"
                  >
                    <CloseIcon />
                  </button>
                </div>

                <div className="modal-body">
                  {renderModalBody()}
                </div>
              </div>
            </div>
          </Modal>

        </div>
      </main>

      <Footer />

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default GeocodeCorrection;
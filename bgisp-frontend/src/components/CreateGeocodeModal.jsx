// src/components/CreateGeocodeModal.jsx
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Box,
  Typography,
  IconButton,
  Divider,
  Paper,
  Chip,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import InfoIcon from "@mui/icons-material/Info";

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    borderRadius: "12px",
    minWidth: "600px",
    maxWidth: "800px",
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  color: "white",
  padding: "20px 24px",
  "& .MuiTypography-root": {
    fontSize: "1.5rem",
    fontWeight: 600,
  },
}));

const InfoSection = styled(Paper)(({ theme }) => ({
  padding: "16px",
  marginBottom: "20px",
  backgroundColor: "#e3f2fd",
  borderRadius: "8px",
  border: "1px solid #90caf9",
}));

const ParentChip = styled(Chip)(({ theme }) => ({
  margin: "4px",
  backgroundColor: "#fff",
  "& .MuiChip-label": {
    fontWeight: 500,
  },
}));

const CreateGeocodeModal = ({
  open,
  onClose,
  creationLevel,
  onCreate,
  parentSelections = {},
  newName = "",
  suggestedGeocode = "",
  isManualInput = false,
  manualGeocode = "",
}) => {
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [fields, setFields] = useState([]);
  const [error, setError] = useState("");

  // Log props for debugging
  useEffect(() => {
    if (open) {
      console.log("Modal opened with props:", {
        creationLevel,
        newName,
        suggestedGeocode,
        isManualInput,
        manualGeocode,
        parentSelections,
      });
    }
  }, [
    open,
    creationLevel,
    newName,
    suggestedGeocode,
    isManualInput,
    manualGeocode,
    parentSelections,
  ]);

  // Get parent hierarchy based on creation level
  const getParentHierarchy = () => {
    if (!creationLevel) return [];

    const hierarchy = [];

    switch (creationLevel.value) {
      case "2": // District
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        break;
      case "3": // City Corporation
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        if (parentSelections.district) {
          hierarchy.push({
            level: "District",
            name: parentSelections.district.label,
            geocode: parentSelections.district.value,
          });
        }
        break;
      case "4": // Upazila
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        if (parentSelections.district) {
          hierarchy.push({
            level: "District",
            name: parentSelections.district.label,
            geocode: parentSelections.district.value,
          });
        }
        break;
      case "5": // Municipality
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        if (parentSelections.district) {
          hierarchy.push({
            level: "District",
            name: parentSelections.district.label,
            geocode: parentSelections.district.value,
          });
        }
        if (parentSelections.upazila) {
          hierarchy.push({
            level: "Upazila",
            name: parentSelections.upazila.label,
            geocode: parentSelections.upazila.value,
          });
        }
        break;
      case "6": // Union
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        if (parentSelections.district) {
          hierarchy.push({
            level: "District",
            name: parentSelections.district.label,
            geocode: parentSelections.district.value,
          });
        }
        if (parentSelections.upazila) {
          hierarchy.push({
            level: "Upazila",
            name: parentSelections.upazila.label,
            geocode: parentSelections.upazila.value,
          });
        }
        break;
      case "7": // Mauza
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        if (parentSelections.district) {
          hierarchy.push({
            level: "District",
            name: parentSelections.district.label,
            geocode: parentSelections.district.value,
          });
        }
        if (parentSelections.upazila) {
          hierarchy.push({
            level: "Upazila",
            name: parentSelections.upazila.label,
            geocode: parentSelections.upazila.value,
          });
        }
        if (parentSelections.union) {
          hierarchy.push({
            level: "Union",
            name: parentSelections.union.label,
            geocode: parentSelections.union.value,
          });
        }
        break;
      case "8": // Village
        if (parentSelections.division) {
          hierarchy.push({
            level: "Division",
            name: parentSelections.division.label,
            geocode: parentSelections.division.value,
          });
        }
        if (parentSelections.district) {
          hierarchy.push({
            level: "District",
            name: parentSelections.district.label,
            geocode: parentSelections.district.value,
          });
        }
        if (parentSelections.upazila) {
          hierarchy.push({
            level: "Upazila",
            name: parentSelections.upazila.label,
            geocode: parentSelections.upazila.value,
          });
        }
        if (parentSelections.union) {
          hierarchy.push({
            level: "Union",
            name: parentSelections.union.label,
            geocode: parentSelections.union.value,
          });
        }
        if (parentSelections.mouza) {
          hierarchy.push({
            level: "Mauza",
            name: parentSelections.mouza.label,
            geocode: parentSelections.mouza.value,
          });
        }
        break;
      default:
        break;
    }

    return hierarchy;
  };

  // Get the current item being created
  const getCurrentItemInfo = () => {
    if (!creationLevel) return { name: "", geocode: "" };

    return {
      level: creationLevel.label,
      name: newName || "",
      geocode: isManualInput ? manualGeocode || "" : suggestedGeocode || "",
    };
  };

  // Load model fields based on creation level
  useEffect(() => {
    if (creationLevel && open) {
      loadModelFields(creationLevel);
    }
  }, [creationLevel, open]);

  // Initialize form data with parent values when fields are loaded
  useEffect(() => {
    if (fields.length > 0 && creationLevel && open) {
      console.log("Initializing form data with fields:", fields);
      console.log("newName received:", newName);
      console.log("creationLevel:", creationLevel);
      console.log("parentSelections:", parentSelections);

      const initialData = {};
      const currentGeocode = isManualInput ? manualGeocode : suggestedGeocode;

      // Get the level name from creationLevel
      const levelName = creationLevel.label.toLowerCase();

      // Map of level names to their corresponding English name fields
      const englishNameFields = {
        division: ["division_name", "DivisionName"],
        district: ["district_name", "DistrictName"],
        "city corporation": [
          "city_corporation_name",
          "CityCorporationName",
          "cityCorporation_name",
        ],
        upazila: ["upazila_name", "UpazilaName"],
        municipality: ["municipality_name", "MunicipalityName"],
        union: ["union_name", "UnionName"],
        mauza: ["mauza_name", "MauzaName"],
        village: ["village_name", "VillageName"],
      };

      // Map parent selections to their corresponding geocode field patterns
      const parentFieldPatterns = {
        division: ["division_geo_code", "division_geocode", "DivisionGeoCode"],
        district: ["district_geo_code", "district_geocode", "DistrictGeoCode"],
        upazila: ["upazila_geo_code", "upazila_geocode", "UpazilaGeoCode"],
        union: ["union_geo_code", "union_geocode", "UnionGeoCode"],
        municipality: [
          "municipality_geo_code",
          "municipality_geocode",
          "MunicipalityGeoCode",
        ],
        "city corporation": [
          "city_corporation_geo_code",
          "city_corporation_geocode",
          "CityCorporationGeoCode",
        ],
        mauza: ["mauza_geo_code", "mauza_geocode", "MauzaGeoCode"],
        mouza: ["mauza_geo_code", "mauza_geocode", "MauzaGeoCode"],
        village: ["village_geo_code", "village_geocode", "VillageGeoCode"],
      };

      // Get the possible English name fields for this level
      const possibleEnglishFields = englishNameFields[levelName] || [];

      fields.forEach((field) => {
        const name = field.name.toLowerCase();

        // Identify level keyword for current level
        const levelKeyword = creationLevel.label
          .toLowerCase()
          .replace(/\s+/g, "");

        // Handle boolean fields (checkboxes)
        if (field.type && field.type.includes('BooleanField')) {
          // Initialize boolean fields with false as default
          initialData[field.name] = false;
          console.log(`Initializing boolean field ${field.name} with false`);
        }
        // Check if this is a geocode field
        else if (name.includes("geo_code") || name.includes("geocode")) {
          let fieldPopulated = false;

          // Try to match with parent selections first
          for (const [parentLevel, patterns] of Object.entries(
            parentFieldPatterns,
          )) {
            // Check if this field matches any pattern for this parent level
            const matchesParentPattern = patterns.some(
              (pattern) =>
                field.name === pattern ||
                field.name.toLowerCase() === pattern.toLowerCase() ||
                name.includes(parentLevel),
            );

            if (matchesParentPattern && parentSelections[parentLevel]) {
              // This is a parent geocode field and we have a selection for it
              initialData[field.name] = parentSelections[parentLevel].value;
              console.log(
                `Populating parent ${parentLevel} geocode field ${field.name} with`,
                parentSelections[parentLevel].value,
              );
              fieldPopulated = true;
              break;
            }
          }

          // If not populated as parent field, check if it's the current level's geocode
          if (!fieldPopulated) {
            // Special handling for city corporation
            if (levelName === "city corporation") {
              // Check if this is the city corporation geocode field
              if (
                name.includes("city_corporation_geo") ||
                name.includes("citycorporationgeo") ||
                name.includes("city corporation geo")
              ) {
                initialData[field.name] = currentGeocode || "";
                console.log(
                  `Auto-populating city corporation geocode ${field.name} with`,
                  currentGeocode,
                );
                fieldPopulated = true;
              }
            }

            // For other levels or if not populated yet
            if (!fieldPopulated) {
              if (name.includes(levelKeyword)) {
                initialData[field.name] = currentGeocode || "";
                console.log(
                  `Auto-populating current level geocode ${field.name} with`,
                  currentGeocode,
                );
              } else {
                // Other geocode fields (if any) remain empty
                initialData[field.name] = "";
                console.log(`Geocode field ${field.name} left empty`);
              }
            }
          }
        }

        // Bengali name field (editable)
        else if (
          name.includes("name_bn") ||
          name.includes("namebn") ||
          name.includes("bangla")
        ) {
          initialData[field.name] = "";
        }

        // English name field (auto-fill)
        else if (
          name.includes("name") &&
          !name.includes("bn") &&
          !name.includes("bangla")
        ) {
          // Check if this is a parent English name field
          let isParentEnglishField = false;
          for (const [parentLevel, patterns] of Object.entries(
            englishNameFields,
          )) {
            if (
              patterns.some(
                (pattern) =>
                  field.name === pattern ||
                  field.name.toLowerCase() === pattern.toLowerCase(),
              ) &&
              parentSelections[parentLevel]
            ) {
              initialData[field.name] =
                parentSelections[parentLevel].label || "";
              console.log(
                `Populating parent ${parentLevel} English name with`,
                parentSelections[parentLevel].label,
              );
              isParentEnglishField = true;
              break;
            }
          }

          // If not a parent English field, populate with newName for current level
          if (!isParentEnglishField) {
            initialData[field.name] = newName || "";
          }
        }

        // Others (like active status, etc.)
        else {
          initialData[field.name] = "";
        }
      });

      console.log("Final initial form data:", initialData);
      setFormData(initialData);
    }
  }, [
    fields,
    creationLevel,
    open,
    newName,
    suggestedGeocode,
    isManualInput,
    manualGeocode,
    parentSelections,
  ]);

  const loadModelFields = async (level) => {
    setLoading(true);
    setError("");

    try {
      console.log("Loading fields for level:", level);

      if (!level || !level.value) {
        throw new Error("Invalid level selection");
      }

      const API_BASE_URL =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

      // Fix: Remove trailing slash from endpoint
      const response = await fetch(
        `${API_BASE_URL}/api/model-fields?level=${level.value}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error Response:", errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Response:", data);

      // Handle the response format from your backend
      if (data.fields && Array.isArray(data.fields)) {
        setFields(data.fields);
      } else if (Array.isArray(data)) {
        setFields(data);
      } else {
        console.error("Unexpected data format:", data);
        setFields([]);
      }
    } catch (error) {
      console.error("Error loading model fields:", error);
      setError(error.message || "Failed to load form fields");
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleCheckboxChange = (fieldName, checked) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: checked,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      if (!creationLevel) {
        throw new Error("No creation level selected");
      }

      const API_BASE_URL =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

      // Prepare the submit data
      const submitData = {
        ...formData,
        level: creationLevel.value,
      };

      console.log("Submitting data to create-geocode:", submitData);

      const response = await fetch(`${API_BASE_URL}/api/create-geocode/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to create record",
        );
      }

      console.log("Creation successful:", data);

      // Call the onCreate prop with all three parameters
      if (onCreate) {
        await onCreate(creationLevel, submitData, data);
      }

      onClose();
    } catch (error) {
      console.error("Submit error:", error);
      setError(error.message || "Failed to create record");
    } finally {
      setLoading(false);
    }
  };

  const isFieldDisabled = (fieldName) => {
    if (!creationLevel) return false;

    const name = fieldName.toLowerCase();

    // Check if this is a geocode field
    if (name.includes("geo_code") || name.includes("geocode")) {
      // Handle city corporation specially
      const levelLabel = creationLevel.label.toLowerCase();
      let levelKeyword;

      if (levelLabel === "city corporation") {
        levelKeyword = "citycorporation"; // for field name matching
      } else {
        levelKeyword = levelLabel.replace(/\s+/g, "");
      }

      // If it's the current level's geocode, disable it (auto-populated)
      if (levelLabel === "city corporation") {
        // Check for city corporation geocode field variations
        if (
          name.includes("city_corporation_geo") ||
          name.includes("citycorporationgeo") ||
          name.includes("city corporation geo")
        ) {
          return true;
        }
      } else if (name.includes(levelKeyword)) {
        return true; // disable only current level's geocode
      }

      // For parent geocode fields that are populated from selections,
      // we might want to make them read-only as well
      const parentLevels = [
        "division",
        "district",
        "upazila",
        "union",
        "municipality",
        "citycorporation",
        "mauza",
        "village",
      ];
      for (const parentLevel of parentLevels) {
        // Special handling for mauza/mouza spelling variation
        if (parentLevel === "mauza") {
          if (
            (name.includes("mauza") || name.includes("mouza")) &&
            (parentSelections["mauza"] || parentSelections["mouza"])
          ) {
            return true;
          }
        }
        // Regular check for other levels
        else if (name.includes(parentLevel) && parentSelections[parentLevel]) {
          return true; // disable parent geocode fields that are auto-populated
        }
      }

      return false; // other geocode fields editable
    }

    // Bengali name fields MUST stay enabled
    if (
      name.includes("name_bn") ||
      name.includes("namebn") ||
      name.includes("bangla")
    ) {
      return false;
    }

    // Check if this is an English name field for current level
    const levelName = creationLevel.label.toLowerCase();
    const englishNameFields = {
      division: ["division_name", "DivisionName"],
      district: ["district_name", "DistrictName"],
      "city corporation": [
        "city_corporation_name",
        "CityCorporationName",
        "cityCorporation_name",
      ],
      upazila: ["upazila_name", "UpazilaName"],
      municipality: ["municipality_name", "MunicipalityName"],
      union: ["union_name", "UnionName"],
      mauza: ["mauza_name", "MauzaName"],
      village: ["village_name", "VillageName"],
    };

    const possibleEnglishFields = englishNameFields[levelName] || [];

    const isEnglishField = possibleEnglishFields.some(
      (f) => fieldName === f || fieldName.toLowerCase() === f.toLowerCase(),
    );

    // Also check if this is a parent English name field
    let isParentEnglishField = false;
    for (const [parentLevel, patterns] of Object.entries(englishNameFields)) {
      if (
        patterns.some(
          (pattern) =>
            fieldName === pattern ||
            fieldName.toLowerCase() === pattern.toLowerCase(),
        ) &&
        parentLevel !== levelName &&
        parentSelections[parentLevel]
      ) {
        isParentEnglishField = true;
        break;
      }
    }

    return isEnglishField || isParentEnglishField;
  };

  const getFieldLabel = (field) => {
    // Convert field name to a readable label
    let label = field.name
      .replace(/_/g, " ")
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();

    // Add (English) or (Bengali) suffix
    if (
      field.name.toLowerCase().includes("name") &&
      !field.name.toLowerCase().includes("bn") &&
      !field.name.toLowerCase().includes("bangla")
    ) {
      label += " (English)";
    } else if (
      field.name.toLowerCase().includes("name_bn") ||
      field.name.toLowerCase().includes("namebn") ||
      field.name.toLowerCase().includes("bangla")
    ) {
      label += " (Bengali)";
    } else if (
      field.name.toLowerCase().includes("geo_code") ||
      field.name.toLowerCase().includes("geocode")
    ) {
      label += " (Geocode)";
    }

    return label;
  };

  const getFieldType = (field) => {
    if (field.type) {
      if (
        field.type.includes("CharField") ||
        field.type.includes("TextField")
      ) {
        return "text";
      } else if (field.type.includes("FloatField")) {
        return "number";
      } else if (
        field.type.includes("IntegerField") ||
        field.type.includes("SmallIntegerField")
      ) {
        return "number";
      } else if (field.type.includes("BooleanField")) {
        return "checkbox";
      } else if (field.type.includes("ChoiceField")) {
        return "select";
      }
    }
    return "text";
  };

  if (!creationLevel) return null;

  const hierarchy = getParentHierarchy();
  const currentItem = getCurrentItemInfo();

  return (
    <StyledDialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <StyledDialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <AutoAwesomeIcon />
            <Typography variant="h6">
              Create New {creationLevel.label}
            </Typography>
          </Box>
          <IconButton onClick={onClose} sx={{ color: "white" }} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </StyledDialogTitle>

      <DialogContent sx={{ mt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Parent Hierarchy Section */}
        {hierarchy.length > 0 && (
          <InfoSection elevation={0}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <InfoIcon color="info" fontSize="small" />
              <Typography variant="subtitle2" color="info.dark">
                Parent Hierarchy
              </Typography>
            </Box>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {hierarchy.map((item, index) => (
                <React.Fragment key={index}>
                  <ParentChip
                    label={`${item.level}: ${item.name} (${item.geocode})`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  {index < hierarchy.length - 1 && (
                    <Typography variant="body2" sx={{ alignSelf: "center" }}>
                      →
                    </Typography>
                  )}
                </React.Fragment>
              ))}
            </Box>
          </InfoSection>
        )}

        {loading && fields.length === 0 ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="300px"
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Typography
              variant="subtitle2"
              color="textSecondary"
              sx={{ mb: 2, mt: 2 }}
            >
              Please fill out the details for the new{" "}
              {creationLevel.label.toLowerCase()}.
            </Typography>
            <Grid container spacing={2}>
              {fields.map((field) => (
                <Grid item xs={12} sm={6} key={field.name}>
                  <FormControl fullWidth variant="outlined" size="small">
                    {field.choices ? (
                      <>
                        <InputLabel>{getFieldLabel(field)}</InputLabel>
                        <Select
                          value={formData[field.name] || ""}
                          onChange={(e) =>
                            handleFieldChange(field.name, e.target.value)
                          }
                          label={getFieldLabel(field)}
                          disabled={isFieldDisabled(field.name)}
                        >
                          <MenuItem value="">None</MenuItem>
                          {field.choices?.map((choice) => (
                            <MenuItem key={choice.value} value={choice.value}>
                              {choice.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </>
                    ) : getFieldType(field) === "checkbox" ? (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData[field.name] || false}
                            onChange={(e) =>
                              handleCheckboxChange(field.name, e.target.checked)
                            }
                            disabled={isFieldDisabled(field.name)}
                            color="primary"
                          />
                        }
                        label={getFieldLabel(field)}
                      />
                    ) : (
                      <TextField
                        label={getFieldLabel(field)}
                        value={formData[field.name] || ""}
                        onChange={(e) =>
                          handleFieldChange(field.name, e.target.value)
                        }
                        type={getFieldType(field)}
                        disabled={isFieldDisabled(field.name)}
                        fullWidth
                        size="small"
                        variant="outlined"
                        required={
                          field.required && !isFieldDisabled(field.name)
                        }
                        InputProps={{
                          readOnly: isFieldDisabled(field.name),
                          sx: isFieldDisabled(field.name)
                            ? {
                                backgroundColor: "#f5f5f5",
                                "& .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#e0e0e0",
                                },
                              }
                            : {},
                        }}
                        helperText={
                          isFieldDisabled(field.name)
                            ? field.name.toLowerCase().includes("geo")
                              ? "Auto-populated from parent selection"
                              : "Auto-populated from main form"
                            : ""
                        }
                      />
                    )}
                  </FormControl>
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </DialogContent>

      <Divider />

      <DialogActions sx={{ p: 2, justifyContent: "space-between" }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={loading || !currentItem.geocode}
          startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            "&:hover": {
              background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
            },
          }}
        >
          {loading ? "Creating..." : "Create"}
        </Button>
      </DialogActions>
    </StyledDialog>
  );
};

export default CreateGeocodeModal;
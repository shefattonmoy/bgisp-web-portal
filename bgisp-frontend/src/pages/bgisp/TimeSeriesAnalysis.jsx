// src/pages/bgisp/TimeSeriesAnalysis.jsx
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartLine,
  faCalendarAlt,
  faDownload,
  faExpand,
  faFilter,
  faSync,
  faEye,
  faChartBar,
  faChartPie,
  faArrowUp,
  faArrowDown,
  faMinus,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

const TimeSeriesAnalysis = () => {
  useEffect(() => {
    document.title = "Time Series Analysis";
  }, []);

  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMadeSelection, setHasMadeSelection] = useState(false);

  // State for all four select options
  const [selectedCensusYear, setSelectedCensusYear] = useState(null);
  const [selectedPopulation, setSelectedPopulation] = useState(null);
  const [selectedBoundary, setSelectedBoundary] = useState(null);
  const [selectedChartView, setSelectedChartView] = useState({
    value: "line",
    label: "Line Chart",
  });

  const navigate = useNavigate();

  // Use the translations hook
  const { language, toggleLanguage, t, translations } = useTranslations();

  // Options for Census Year dropdown - Updated to 1991, 2001, 2011, 2022
  const censusYearOptions = useMemo(
    () => [
      { value: "1991", label: "1991" },
      { value: "2001", label: "2001" },
      { value: "2011", label: "2011" },
      { value: "2022", label: "2022" },
    ],
    [],
  );

  // Options for Population dropdown
  const populationOptions = useMemo(
    () => [
      { value: "number", label: "Total Population" },
      { value: "density", label: "Population Density" },
      { value: "male", label: "Male Population" },
      { value: "female", label: "Female Population" },
    ],
    [],
  );

  // Options for Administrative Boundary dropdown
  const boundaryOptions = useMemo(
    () => [
      { value: "division", label: "Division" },
      { value: "district", label: "District" },
      { value: "city_corporation", label: "City Corporation" },
      { value: "upazilla", label: "Upazilla/Thana" },
      { value: "municipality", label: "Municipality" },
      { value: "union", label: "Union/Ward" },
      { value: "mauza", label: "Mauza" },
      { value: "village", label: "Village" },
    ],
    [],
  );

  // Options for Chart View dropdown
  const chartViewOptions = useMemo(
    () => [
      { value: "line", label: "Line Chart" },
      { value: "bar", label: "Bar Chart" },
      { value: "area", label: "Area Chart" },
      { value: "pie", label: "Pie Chart" },
    ],
    [],
  );

  // Colors for charts
  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884d8",
    "#82ca9d",
    "#FF6B6B",
    "#4ECDC4",
  ];

  // Bangladesh census data (sample values in millions for demonstration)
  const censusDataMap = {
    "1991": {
      total: 106.3,
      male: 54.8,
      female: 51.5,
      density: 720,
    },
    "2001": {
      total: 124.4,
      male: 64.1,
      female: 60.3,
      density: 843,
    },
    "2011": {
      total: 144.0,
      male: 72.1,
      female: 71.9,
      density: 976,
    },
    "2022": {
      total: 165.2,
      male: 81.7,
      female: 83.5,
      density: 1119,
    },
  };

  // Division-wise sample data (in millions)
  const divisionData = {
    Dhaka: { "1991": 23.5, "2001": 29.2, "2011": 36.4, "2022": 44.2 },
    Chittagong: { "1991": 20.6, "2001": 24.3, "2011": 28.4, "2022": 33.2 },
    Rajshahi: { "1991": 14.2, "2001": 16.4, "2011": 18.5, "2022": 20.4 },
    Khulna: { "1991": 12.7, "2001": 14.7, "2011": 15.7, "2022": 17.4 },
    Barisal: { "1991": 7.5, "2001": 8.2, "2011": 8.3, "2022": 9.1 },
    Sylhet: { "1991": 6.8, "2001": 7.9, "2011": 9.9, "2022": 11.0 },
    Rangpur: { "1991": 12.1, "2001": 13.9, "2011": 15.8, "2022": 17.6 },
    Mymensingh: { "1991": 8.9, "2001": 9.9, "2011": 11.4, "2022": 12.2 },
  };

  // Generate time series data based on selections
  const generateTimeSeriesData = () => {
    if (!selectedCensusYear || !selectedPopulation || !selectedBoundary) {
      return [];
    }

    const censusYears = ["1991", "2001", "2011", "2022"];
    const data = [];

    if (selectedBoundary.value === "division") {
      // For division, show data for all divisions in the selected census year
      const year = selectedCensusYear.value;
      return Object.entries(divisionData).map(([name, values]) => ({
        name,
        value: getPopulationValue(values[year], selectedPopulation.value),
      }));
    } else {
      // For time series across census years
      return censusYears.map((year) => {
        let baseValue;
        if (selectedBoundary.value === "division") {
          baseValue = divisionData.Dhaka[year];
        } else {
          baseValue = censusDataMap[year].total;
        }

        return {
          year,
          value: getPopulationValue(baseValue, selectedPopulation.value),
        };
      });
    }
  };

  // Helper function to get specific population metric
  const getPopulationValue = (baseValue, metric) => {
    const multiplier = 
      metric === "male" ? 0.505 :
      metric === "female" ? 0.495 :
      metric === "density" ? 6.8 : 1;
    
    return Math.round(baseValue * multiplier * 10) / 10;
  };

  // Generate pie chart data based on boundary selection
  const generatePieData = () => {
    if (selectedBoundary?.value === "division" && selectedCensusYear) {
      const year = selectedCensusYear.value;
      return Object.entries(divisionData).map(([name, values]) => ({
        name,
        value: getPopulationValue(values[year], selectedPopulation?.value || "number"),
      }));
    }
    
    // Default pie data for other boundaries
    return [
      { name: "Urban", value: 35 },
      { name: "Rural", value: 65 },
    ];
  };

  // Fetch time series data from backend
  useEffect(() => {
    const fetchTimeSeriesData = async () => {
      if (!selectedCensusYear || !selectedPopulation || !selectedBoundary) {
        return;
      }

      try {
        setLoading(true);
        setHasMadeSelection(true);
        // Simulate API call
        setTimeout(() => {
          const data = generateTimeSeriesData();
          setTimeSeriesData(data);
          setLoading(false);
        }, 800);
      } catch (error) {
        console.error("Error fetching time series data:", error);
        setError("Failed to load time series data. Please try again later.");
        setLoading(false);
      }
    };

    fetchTimeSeriesData();
  }, [selectedCensusYear, selectedPopulation, selectedBoundary]);

  // Handle select changes
  const handleCensusYearChange = (selectedOption) => {
    setSelectedCensusYear(selectedOption);
  };

  const handlePopulationChange = (selectedOption) => {
    setSelectedPopulation(selectedOption);
  };

  const handleBoundaryChange = (selectedOption) => {
    setSelectedBoundary(selectedOption);
  };

  const handleChartViewChange = (selectedOption) => {
    setSelectedChartView(selectedOption);
  };

  // Calculate statistics
  const calculateStats = () => {
    if (timeSeriesData.length === 0) return null;

    const values = timeSeriesData.map(d => d.value);
    const total = values.reduce((sum, val) => sum + val, 0);
    const average = total / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    
    let growthRate = 0;
    if (values.length > 1) {
      const firstValue = values[0];
      const lastValue = values[values.length - 1];
      growthRate = ((lastValue - firstValue) / firstValue) * 100;
    }

    return {
      total: selectedBoundary?.value === "division" ? total : values[values.length - 1],
      average,
      max,
      min,
      growthRate,
    };
  };

  // Render chart based on selected chart view
  const renderChart = () => {
    if (!hasMadeSelection) {
      return (
        <div className="d-flex justify-content-center align-items-center h-100">
          <div className="text-center">
            <p className="text-muted mt-5 fs-5">
              Chart will be displayed here once you select the filters above
            </p>
          </div>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="d-flex justify-content-center align-items-center h-100">
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading data...</p>
          </div>
        </div>
      );
    }

    if (!selectedCensusYear || !selectedPopulation || !selectedBoundary) {
      return (
        <div className="d-flex justify-content-center align-items-center h-100">
          <div className="text-center">
            <FontAwesomeIcon icon={faChartBar} size="3x" className="text-muted mb-3" />
            <p className="text-muted">
              Please select all filters to view the chart
            </p>
          </div>
        </div>
      );
    }

    if (timeSeriesData.length === 0) {
      return (
        <div className="d-flex justify-content-center align-items-center h-100">
          <p className="text-muted">
            No data available for the selected filters
          </p>
        </div>
      );
    }

    const chartData =
      selectedChartView.value === "pie" ? generatePieData() : timeSeriesData;

    const formatYAxis = (value) => {
      if (selectedPopulation?.value === "density") {
        return `${value} /km²`;
      }
      return value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : value;
    };

    const formatTooltip = (value) => {
      if (selectedPopulation?.value === "density") {
        return `${value.toLocaleString()} people/km²`;
      }
      return value.toLocaleString();
    };

    switch (selectedChartView.value) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={selectedBoundary?.value === "division" ? "name" : "year"} />
              <YAxis tickFormatter={formatYAxis} />
              <Tooltip formatter={formatTooltip} />
              <Legend />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#8884d8"
                strokeWidth={2}
                name={selectedPopulation?.label || "Population"}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case "bar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={selectedBoundary?.value === "division" ? "name" : "year"} />
              <YAxis tickFormatter={formatYAxis} />
              <Tooltip formatter={formatTooltip} />
              <Legend />
              <Bar
                dataKey="value"
                fill="#82ca9d"
                name={selectedPopulation?.label || "Population"}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case "area":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={selectedBoundary?.value === "division" ? "name" : "year"} />
              <YAxis tickFormatter={formatYAxis} />
              <Tooltip formatter={formatTooltip} />
              <Legend />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.3}
                name={selectedPopulation?.label || "Population"}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ name, value, percent }) => {
                  if (selectedPopulation?.value === "density") {
                    return `${name}: ${value} /km² (${(percent * 100).toFixed(1)}%)`;
                  }
                  return `${name}: ${value.toFixed(1)}M (${(percent * 100).toFixed(1)}%)`;
                }}
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={formatTooltip} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const stats = calculateStats();

  return (
    <div className="homepage">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Main Content */}
      <div className="content-section p-4">
        {/* Header Section */}
        <div className="mb-4">
          <h2 className="fw-bold mb-2">Time Series Analysis</h2>
        </div>

        {/* Filters Row - All four select options */}
        <div className="row mb-4 bg-white p-3 rounded shadow-sm">
          {/* Census Year Selector */}
          <div className="col-md-3 mb-3">
            <div className="form-group">
              <label
                htmlFor="censusYear"
                className="form-label fw-semibold mb-2"
              >
                <FontAwesomeIcon icon={faCalendarAlt} className="me-2" />
                Census Year
              </label>
              <Select
                id="censusYear"
                value={selectedCensusYear}
                onChange={handleCensusYearChange}
                options={censusYearOptions}
                placeholder="Select Census Year..."
                isClearable
                className="react-select-container"
                classNamePrefix="react-select"
              />
            </div>
          </div>

          {/* Population Selector */}
          <div className="col-md-3 mb-3">
            <div className="form-group">
              <label
                htmlFor="population"
                className="form-label fw-semibold mb-2"
              >
                <FontAwesomeIcon icon={faChartBar} className="me-2" />
                Population Metric
              </label>
              <Select
                id="population"
                value={selectedPopulation}
                onChange={handlePopulationChange}
                options={populationOptions}
                placeholder="Select Population Metric..."
                isClearable
                className="react-select-container"
                classNamePrefix="react-select"
              />
            </div>
          </div>

          {/* Administrative Boundary Selector */}
          <div className="col-md-3 mb-3">
            <div className="form-group">
              <label htmlFor="boundary" className="form-label fw-semibold mb-2">
                <FontAwesomeIcon icon={faFilter} className="me-2" />
                Administrative Boundary
              </label>
              <Select
                id="boundary"
                value={selectedBoundary}
                onChange={handleBoundaryChange}
                options={boundaryOptions}
                placeholder="Select Boundary..."
                isClearable
                className="react-select-container"
                classNamePrefix="react-select"
              />
            </div>
          </div>

          {/* Chart View Selector */}
          <div className="col-md-3 mb-3">
            <div className="form-group">
              <label
                htmlFor="chartView"
                className="form-label fw-semibold mb-2"
              >
                <FontAwesomeIcon icon={faChartLine} className="me-2" />
                Chart View
              </label>
              <Select
                id="chartView"
                value={selectedChartView}
                onChange={handleChartViewChange}
                options={chartViewOptions}
                placeholder="Select Chart View..."
                className="react-select-container"
                classNamePrefix="react-select"
              />
            </div>
          </div>
        </div>

        {/* Chart Visualization Container */}
        <div className="row">
          <div className="col-12" style={{ paddingLeft: "0px", paddingRight: "0px" }}>
            <div className="card rounded shadow-sm">
              {hasMadeSelection && selectedCensusYear && selectedPopulation && selectedBoundary && (
                <div className="card-header bg-white border-bottom-0 pt-3">
                  <h5 className="mb-0">
                    {selectedCensusYear && selectedBoundary?.value !== "division" && (
                      <span className="text-muted fs-6">
                        Census Years: 1991-2022
                      </span>
                    )}
                    {selectedCensusYear && selectedBoundary?.value === "division" && (
                      <span className="text-muted fs-6">
                        Census Year: {selectedCensusYear.label}
                      </span>
                    )}
                  </h5>
                </div>
              )}
              <div className="card-body">
                <div
                  className="chart-container"
                  style={{
                    minHeight: "450px",
                    backgroundColor: "#ffffff",
                    borderRadius: "8px",
                    padding: "20px",
                  }}
                >
                  {renderChart()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Footer */}
      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      <style jsx>{`
        .content-section {
          min-width: 1200px;
          margin: 0 auto;
        }

        .stat-card {
          padding: 20px;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 12px;
          text-align: center;
          transition: transform 0.2s;
          height: 100%;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .stat-card h6 {
          font-size: 0.9rem;
          margin-bottom: 12px;
          color: #6c757d;
          font-weight: 500;
        }

        .stat-card h3 {
          font-size: 1.8rem;
          margin-bottom: 0;
          color: #2c3e50;
          font-weight: 600;
        }

        .react-select-container {
          min-width: 200px;
        }

        .card {
          border: none;
          border-radius: 12px;
        }

        .card-header {
          border-radius: 12px 12px 0 0 !important;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .content-section {
            min-width: auto;
            padding: 1rem;
          }

          .stat-card h3 {
            font-size: 1.4rem;
          }
        }
      `}</style>
    </div>
  );
};

export default TimeSeriesAnalysis;
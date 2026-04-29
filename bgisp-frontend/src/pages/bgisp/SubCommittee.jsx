// src/pages/bgisp/SubCommittee.jsx
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faDownload,
  faCalendar,
  faFileAlt,
} from "@fortawesome/free-solid-svg-icons";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";

import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

const SubCommittee = () => {
  useEffect(() => {
    document.title = "Sub-Committees";
  }, []);

  const [organizationData, setOrganizationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [meetingSearchTerm, setMeetingSearchTerm] = useState("");
  const [noticeSearchTerm, setNoticeSearchTerm] = useState("");
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const [activeTab, setActiveTab] = useState("members");
  const navigate = useNavigate();

  const { language, toggleLanguage, t, translations } = useTranslations();

  // Mock data for Sub-Committee Members
  const mockSubCommitteeData = [
    {
      id: 1,
      sl: "1",
      organization: "Bangladesh University of Engineering and Technology",
      committee_role: "Chairperson",
      designation: "Professor, Department of CSE",
    },
    {
      id: 2,
      sl: "2",
      organization: "University of Dhaka",
      committee_role: "Co-Chair",
      designation: "Associate Professor, IIT",
    },
    {
      id: 3,
      sl: "3",
      organization: "North South University",
      committee_role: "Secretary",
      designation: "Assistant Professor, ECE",
    },
    {
      id: 4,
      sl: "4",
      organization: "BRAC University",
      committee_role: "Member",
      designation: "Senior Lecturer, CSE",
    },
    {
      id: 5,
      sl: "5",
      organization: "Bangladesh Computer Council",
      committee_role: "Technical Lead",
      designation: "Senior Systems Analyst",
    },
    {
      id: 6,
      sl: "6",
      organization: "ICT Division, Government of Bangladesh",
      committee_role: "Advisor",
      designation: "Joint Secretary",
    },
    {
      id: 7,
      sl: "7",
      organization: "Daffodil International University",
      committee_role: "Member",
      designation: "Head, Department of Software Engineering",
    },
    {
      id: 8,
      sl: "8",
      organization: "Ahsanullah University of Science and Technology",
      committee_role: "Member",
      designation: "Assistant Professor, CSE",
    },
    {
      id: 9,
      sl: "9",
      organization: "United International University",
      committee_role: "Coordinator",
      designation: "Associate Professor, CSE",
    },
    {
      id: 10,
      sl: "10",
      organization: "Bangladesh Telecommunication Regulatory Commission",
      committee_role: "Member",
      designation: "Director, Spectrum Management",
    },
    {
      id: 11,
      sl: "11",
      organization: "Jahangirnagar University",
      committee_role: "Member",
      designation: "Professor, Department of CSE",
    },
    {
      id: 12,
      sl: "12",
      organization: "Shahjalal University of Science and Technology",
      committee_role: "Member",
      designation: "Professor, Department of CSE",
    },
  ];

  // Empty mock data for Meetings (to be filled later)
  const mockMeetingsData = [];

  // Empty mock data for Notices (to be filled later)
  const mockNoticesData = [];

  // Define columns for Members tab
  const columns = useMemo(
    () => [
      {
        header: "SL",
        accessorKey: "sl",
        cell: (info) => (
          <span className="serial-number">{info.getValue()}</span>
        ),
        size: 70,
      },
      {
        header: "Name of Member Organization",
        accessorKey: "organization",
        cell: (info) => info.getValue() || "—",
        size: 350,
      },
      {
        header: "Committee Role",
        accessorKey: "committee_role",
        cell: (info) => info.getValue() || "—",
        size: 200,
      },
      {
        header: "Designation of Member",
        accessorKey: "designation",
        cell: (info) => info.getValue() || "—",
        size: 250,
      },
    ],
    [],
  );

  // Define columns for Meetings tab
  const meetingColumns = useMemo(
    () => [
      {
        header: "SL",
        accessorKey: "sl",
        cell: (info) => (
          <span className="serial-number">{info.getValue()}</span>
        ),
        size: 70,
      },
      {
        header: "Title",
        accessorKey: "title",
        cell: (info) => info.getValue() || "—",
        size: 300,
      },
      {
        header: "Description",
        accessorKey: "description",
        cell: (info) => (
          <div className="description-cell">
            {info.getValue()
              ? info.getValue().length > 100
                ? `${info.getValue().substring(0, 100)}...`
                : info.getValue()
              : "—"}
          </div>
        ),
        size: 400,
      },
      {
        header: "Date",
        accessorKey: "date",
        cell: (info) => info.getValue() || "—",
        size: 150,
      },
    ],
    [],
  );

  // Filter data based on search only (for Members tab)
  const filteredData = useMemo(() => {
    if (!organizationData.length) return [];

    let filtered = [...organizationData];

    // Apply search filter only
    if (searchTerm) {
      filtered = filtered.filter(
        (person) =>
          person.organization
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          person.committee_role
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          person.designation?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    return filtered;
  }, [searchTerm, organizationData]);

  // Mock data for Meetings
  const [meetingData, setMeetingData] = useState(mockMeetingsData);
  const [noticeData, setNoticeData] = useState(mockNoticesData);

  // Filter meeting data based on search
  const filteredMeetingData = useMemo(() => {
    if (!meetingData.length) return [];

    if (!meetingSearchTerm) return meetingData;

    return meetingData.filter(
      (meeting) =>
        meeting.title
          ?.toLowerCase()
          .includes(meetingSearchTerm.toLowerCase()) ||
        meeting.description
          ?.toLowerCase()
          .includes(meetingSearchTerm.toLowerCase()) ||
        meeting.date?.toLowerCase().includes(meetingSearchTerm.toLowerCase()),
    );
  }, [meetingData, meetingSearchTerm]);

  // Filter notice data based on search
  const filteredNoticeData = useMemo(() => {
    if (!noticeData.length) return [];

    if (!noticeSearchTerm) return noticeData;

    return noticeData.filter(
      (notice) =>
        notice.title?.toLowerCase().includes(noticeSearchTerm.toLowerCase()) ||
        notice.description
          ?.toLowerCase()
          .includes(noticeSearchTerm.toLowerCase()),
    );
  }, [noticeData, noticeSearchTerm]);

  // Create table instance for Members
  const membersTable = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      globalFilter: filtering,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFiltering,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 20,
      },
    },
  });

  // Create table instance for Meetings
  const meetingsTable = useReactTable({
    data: filteredMeetingData,
    columns: meetingColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 20,
      },
    },
  });

  useEffect(() => {
    const fetchOrganizationData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Using mock data instead of API call
        setTimeout(() => {
          const dataWithSl = mockSubCommitteeData.map((item, index) => ({
            ...item,
            sl: (index + 1).toString(),
          }));

          setOrganizationData(dataWithSl);
          setLoading(false);
        }, 500);

        // Uncomment below for actual API call
        // const langParam = language === "EN" ? "en" : "bn";
        // const response = await fetch(
        //   `${
        //     import.meta.env.VITE_API_BASE_URL
        //   }/api/get_sub_committees/?lang=${langParam}`,
        // );
        // if (!response.ok) {
        //   throw new Error(`HTTP error! status: ${response.status}`);
        // }
        // const data = await response.json();
        // const dataWithSl = data.map((item, index) => ({
        //   ...item,
        //   sl: (index + 1).toString(),
        //   id: item.id || index,
        // }));
        // setOrganizationData(dataWithSl);
        // setLoading(false);
      } catch (error) {
        console.error("Error fetching organization data:", error);
        setError(t.errorLoading);
        setLoading(false);
        setOrganizationData([]);
      }
    };

    fetchOrganizationData();
  }, [language]);

  // Export to CSV
  const exportToCsv = () => {
    const headers = [
      "SL",
      "Name of Organization",
      "Committee Role",
      "Designation",
    ];
    const csvRows = [];

    // Add headers
    csvRows.push(headers.join(","));

    // Add data rows
    filteredData.forEach((item) => {
      const row = [
        item.sl,
        `"${item.organization || ""}"`,
        `"${item.committee_role || ""}"`,
        `"${item.designation || ""}"`,
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sub_committees.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Clear search for Members tab
  const clearSearch = () => {
    setSearchTerm("");
  };

  // Clear search for Meetings tab
  const clearMeetingSearch = () => {
    setMeetingSearchTerm("");
  };

  // Clear search for Notices tab
  const clearNoticeSearch = () => {
    setNoticeSearchTerm("");
  };

  // Get current table based on active tab
  const getCurrentTable = () => {
    switch (activeTab) {
      case "members":
        return membersTable;
      case "meetings":
        return meetingsTable;
      default:
        return membersTable;
    }
  };

  // Get current data length for pagination info
  const getCurrentDataLength = () => {
    switch (activeTab) {
      case "members":
        return filteredData.length;
      case "meetings":
        return filteredMeetingData.length;
      case "notices":
        return filteredNoticeData.length;
      default:
        return 0;
    }
  };

  const currentTable = getCurrentTable();
  const currentDataLength = getCurrentDataLength();

  return (
    <div className="tech-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />
      <div className="organization-main-content">
        <div className="container px-4 py-4">
          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap"></div>

          <div
            className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3"
            style={{ marginTop: 72 }}
          >
            <h3 className="fw-bold mb-0">Sub-Committee</h3>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              {activeTab === "members" && (
                <>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={exportToCsv}
                  >
                    <FontAwesomeIcon icon={faDownload} className="me-2" />
                    Download CSV
                  </button>
                  <div className="search-container-small">
                    <FontAwesomeIcon
                      icon={faSearch}
                      className="search-icon-small"
                    />
                    <input
                      type="text"
                      placeholder="Search members..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input-small"
                    />
                    {searchTerm && (
                      <button
                        className="clear-search-small"
                        onClick={clearSearch}
                      >
                        ×
                      </button>
                    )}
                  </div>
                </>
              )}
              {activeTab === "meetings" && (
                <div className="search-container-small">
                  <FontAwesomeIcon
                    icon={faSearch}
                    className="search-icon-small"
                  />
                  <input
                    type="text"
                    placeholder="Search meetings..."
                    value={meetingSearchTerm}
                    onChange={(e) => setMeetingSearchTerm(e.target.value)}
                    className="search-input-small"
                  />
                  {meetingSearchTerm && (
                    <button
                      className="clear-search-small"
                      onClick={clearMeetingSearch}
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
              {activeTab === "notices" && (
                <div className="search-container-small">
                  <FontAwesomeIcon
                    icon={faSearch}
                    className="search-icon-small"
                  />
                  <input
                    type="text"
                    placeholder="Search notices..."
                    value={noticeSearchTerm}
                    onChange={(e) => setNoticeSearchTerm(e.target.value)}
                    className="search-input-small"
                  />
                  {noticeSearchTerm && (
                    <button
                      className="clear-search-small"
                      onClick={clearNoticeSearch}
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="tabs-container">
            <div className="tabs-nav">
              <button
                className={`tab-btn ${activeTab === "members" ? "active" : ""}`}
                onClick={() => setActiveTab("members")}
              >
                Members
              </button>
              <button
                className={`tab-btn ${activeTab === "meetings" ? "active" : ""}`}
                onClick={() => setActiveTab("meetings")}
              >
                Meetings
              </button>
              <button
                className={`tab-btn ${activeTab === "notices" ? "active" : ""}`}
                onClick={() => setActiveTab("notices")}
              >
                Notices
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {/* Members Tab */}
              {activeTab === "members" && (
                <>
                  {error ? (
                    <div className="error-state">
                      <div className="error-icon">⚠️</div>
                      <h3>{t.errorLoading}</h3>
                      <button
                        className="retry-btn"
                        onClick={() => window.location.reload()}
                      >
                        Retry
                      </button>
                    </div>
                  ) : loading ? (
                    <div className="loading-state">
                      <div className="loading-spinner"></div>
                      <p>Loading sub-committee members...</p>
                    </div>
                  ) : (
                    <div className="table-container">
                      <table className="committee-table">
                        <thead>
                          {membersTable.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                              {headerGroup.headers.map((header) => (
                                <th
                                  key={header.id}
                                  onClick={header.column.getToggleSortingHandler()}
                                  style={{
                                    width: header.getSize(),
                                    cursor: header.column.getCanSort()
                                      ? "pointer"
                                      : "default",
                                  }}
                                >
                                  <div className="d-flex align-items-center">
                                    {flexRender(
                                      header.column.columnDef.header,
                                      header.getContext(),
                                    )}
                                    {header.column.getIsSorted() && (
                                      <span className="ms-1">
                                        {header.column.getIsSorted() === "asc"
                                          ? " ↑"
                                          : " ↓"}
                                      </span>
                                    )}
                                  </div>
                                </th>
                              ))}
                            </tr>
                          ))}
                        </thead>
                        <tbody>
                          {membersTable.getRowModel().rows.length > 0 ? (
                            membersTable.getRowModel().rows.map((row) => (
                              <tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                  <td key={cell.id}>
                                    {flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext(),
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="text-center py-4">
                                {searchTerm
                                  ? "No members found matching your search"
                                  : "No members found"}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>

                      {/* Pagination for Members */}
                      {filteredData.length > 0 && (
                        <div className="pagination-container">
                          <div className="pagination-info">
                            Showing{" "}
                            {membersTable.getState().pagination.pageIndex *
                              membersTable.getState().pagination.pageSize +
                              1}{" "}
                            to{" "}
                            {Math.min(
                              (membersTable.getState().pagination.pageIndex +
                                1) *
                                membersTable.getState().pagination.pageSize,
                              filteredData.length,
                            )}{" "}
                            of {filteredData.length} entries
                          </div>
                          <div className="pagination-controls">
                            <button
                              onClick={() => membersTable.setPageIndex(0)}
                              disabled={!membersTable.getCanPreviousPage()}
                              className="pagination-btn"
                            >
                              First
                            </button>
                            <button
                              onClick={() => membersTable.previousPage()}
                              disabled={!membersTable.getCanPreviousPage()}
                              className="pagination-btn"
                            >
                              Previous
                            </button>
                            <span className="pagination-page">
                              Page{" "}
                              {membersTable.getState().pagination.pageIndex + 1}{" "}
                              of {membersTable.getPageCount()}
                            </span>
                            <button
                              onClick={() => membersTable.nextPage()}
                              disabled={!membersTable.getCanNextPage()}
                              className="pagination-btn"
                            >
                              Next
                            </button>
                            <button
                              onClick={() =>
                                membersTable.setPageIndex(
                                  membersTable.getPageCount() - 1,
                                )
                              }
                              disabled={!membersTable.getCanNextPage()}
                              className="pagination-btn"
                            >
                              Last
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Meetings Tab */}
              {activeTab === "meetings" && (
                <div className="table-container">
                  <table className="committee-table">
                    <thead>
                      {meetingsTable.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <th
                              key={header.id}
                              style={{ width: header.getSize() }}
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={4} className="text-center py-5">
                          <div className="no-data-message">
                            <FontAwesomeIcon
                              icon={faCalendar}
                              className="no-data-icon-large"
                            />
                            <p className="mt-3 text-muted">
                              No meetings scheduled at this time.
                            </p>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Notices Tab - Card Format with Bootstrap Grid */}
              {activeTab === "notices" && (
                <div className="notices-container">
                  <div className="no-data-state">
                    <FontAwesomeIcon
                      icon={faFileAlt}
                      className="no-data-icon"
                    />
                    <p>No notices available at this time.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Styles */}
      <style jsx>{`
        .tech-page {
          min-height: 100vh;
          background-color: #f8f9fa;
        }

        .organization-main-content {
          background-color: white;
          min-height: calc(100vh - 200px);
        }

        /* Tabs Styles */
        .tabs-container {
          margin-top: 20px;
        }

        .tabs-nav {
          display: flex;
          border-bottom: 2px solid #e9ecef;
          margin-bottom: 20px;
        }

        .tab-btn {
          padding: 12px 24px;
          background: none;
          border: none;
          font-size: 1rem;
          font-weight: 500;
          color: #666;
          cursor: pointer;
          position: relative;
          transition: all 0.3s ease;
        }

        .tab-btn:hover {
          color: #008080;
        }

        .tab-btn.active {
          color: #008080;
        }

        .tab-btn.active::after {
          content: "";
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 2px;
          background-color: #008080;
        }

        .tab-content {
          padding: 20px 0;
        }

        .btn-view {
          background: none;
          border: 1px solid #008080;
          color: #008080;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .btn-view:hover {
          background: #008080;
          color: white;
        }

        .text-center {
          text-align: center;
        }

        .py-4 {
          padding-top: 1.5rem;
          padding-bottom: 1.5rem;
        }

        .py-5 {
          padding-top: 3rem;
          padding-bottom: 3rem;
        }

        .mt-3 {
          margin-top: 1rem;
        }

        .description-cell {
          max-width: 400px;
          word-wrap: break-word;
        }

        /* Notices Card Styles */
        .notices-container {
          padding: 20px 0;
        }

        .notice-card {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .notice-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
        }

        .notice-card-header {
          padding: 20px 20px 15px;
          border-bottom: 1px solid #f0f0f0;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .notice-icon {
          color: #008080;
          font-size: 1.2rem;
          margin-top: 3px;
          flex-shrink: 0;
        }

        .notice-title {
          flex: 1;
          margin: 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #333;
          line-height: 1.4;
        }

        .notice-card-body {
          padding: 20px;
          flex: 1;
        }

        .notice-description {
          color: #666;
          line-height: 1.6;
          margin-bottom: 15px;
        }

        .notice-date {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #888;
          font-size: 0.9rem;
        }

        .date-icon {
          color: #008080;
        }

        .no-data-state {
          text-align: center;
          padding: 60px 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .no-data-icon {
          font-size: 3rem;
          color: #ccc;
          margin-bottom: 15px;
        }

        .no-data-icon-large {
          font-size: 4rem;
          color: #ccc;
          margin-bottom: 15px;
        }

        .no-data-state p {
          color: #666;
          font-size: 1.1rem;
        }

        .no-data-message {
          text-align: center;
          padding: 20px;
        }

        .no-data-message p {
          color: #666;
          font-size: 1rem;
        }

        .main-nav {
          display: flex;
          gap: 1.5rem;
        }

        .nav-link {
          color: #333;
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
        }

        .nav-link:hover {
          color: #008080;
        }

        .text-teal {
          color: #008080;
        }

        .text-muted {
          color: #6c757d !important;
        }

        .search-small {
          cursor: pointer;
        }

        .auth-buttons .btn-link {
          text-decoration: none;
          color: #333;
          font-weight: 500;
        }

        .auth-buttons .btn-link:hover {
          color: #008080;
        }

        .btn-outline-secondary {
          border: 1px solid #ddd;
          color: #333;
          padding: 8px 16px;
          font-size: 0.95rem;
        }

        .btn-outline-secondary:hover {
          background-color: #f8f9fa;
          border-color: #008080;
          color: #008080;
        }

        .search-container-small {
          position: relative;
          width: 250px;
        }

        .search-icon-small {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
          font-size: 0.9rem;
        }

        .search-input-small {
          width: 100%;
          padding: 8px 12px 8px 35px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 0.95rem;
          outline: none;
        }

        .search-input-small:focus {
          border-color: #008080;
        }

        .clear-search-small {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #999;
          font-size: 1.2rem;
          cursor: pointer;
          padding: 0;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .clear-search-small:hover {
          color: #333;
        }

        /* Table Styles */
        .table-container {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 4px;
          overflow: auto;
        }

        .committee-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .committee-table thead {
          background-color: #f8f9fa;
          border-bottom: 2px solid #008080;
        }

        .committee-table th {
          padding: 12px 15px;
          text-align: left;
          font-weight: 600;
          color: #333;
          white-space: nowrap;
        }

        .committee-table tbody tr {
          border-bottom: 1px solid #e9ecef;
        }

        .committee-table tbody tr:nth-child(even) {
          background-color: #f8f9fa;
        }

        .committee-table tbody tr:hover {
          background-color: #f0f9ff;
        }

        .committee-table td {
          padding: 12px 15px;
          color: #333;
        }

        .serial-number {
          display: inline-block;
          color: #333;
        }

        /* Pagination */
        .pagination-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-top: 1px solid #e9ecef;
          background: white;
        }

        .pagination-info {
          color: #666;
          font-size: 0.9rem;
        }

        .pagination-controls {
          display: flex;
          gap: 5px;
        }

        .pagination-btn {
          padding: 6px 12px;
          border: 1px solid #ddd;
          background: white;
          color: #333;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9rem;
        }

        .pagination-btn:hover:not(:disabled) {
          background-color: #f0f0f0;
          border-color: #008080;
          color: #008080;
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-page {
          padding: 6px 12px;
          color: #333;
          font-size: 0.9rem;
        }

        .footer-note {
          font-size: 0.85rem;
          color: #6c757d;
        }

        /* States */
        .error-state,
        .loading-state {
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          margin: 20px 0;
        }

        .error-icon {
          font-size: 3rem;
          margin-bottom: 15px;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #f0f0f0;
          border-left: 3px solid #008080;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .retry-btn {
          background: #008080;
          color: white;
          border: none;
          padding: 10px 25px;
          border-radius: 4px;
          font-weight: 500;
          cursor: pointer;
          margin-top: 15px;
        }

        .retry-btn:hover {
          background: #006666;
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .main-nav {
            gap: 1rem;
          }

          .main-nav .nav-link {
            font-size: 0.85rem;
          }
        }

        @media (max-width: 992px) {
          .d-flex.justify-content-between {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 1rem;
          }

          .pagination-container {
            flex-direction: column;
            gap: 10px;
          }
        }

        @media (max-width: 768px) {
          .tabs-nav {
            flex-wrap: wrap;
          }

          .tab-btn {
            flex: 1;
            padding: 10px 16px;
            font-size: 0.9rem;
          }

          .search-container-small {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default SubCommittee;

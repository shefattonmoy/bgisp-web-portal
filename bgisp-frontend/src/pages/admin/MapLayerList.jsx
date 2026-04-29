import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faEdit,
  faTrash,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import DataTable from "react-data-table-component";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";

const MapLayerList = () => {
  const [layers, setLayers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    layer_id: "",
    layer_group: "",
    layer_display_name: "",
    layer_url: "",
  });

  useEffect(() => {
    document.title = "Map Layer List";
    fetchMapLayers();
  }, []);

  const fetchMapLayers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/map_layer_list/`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setLayers(data);
    } catch (error) {
      console.error("Error fetching map layers:", error);
      alert("Failed to load map layers. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const isUpdate = Boolean(formData.id);

    const url = isUpdate
      ? `${import.meta.env.VITE_API_BASE_URL}/map_layer_list/${formData.id}/update/`
      : `${import.meta.env.VITE_API_BASE_URL}/map_layer_list/create/`;

    const method = isUpdate ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(isUpdate ? "Updated successfully!" : "Added successfully!");
        fetchMapLayers();
        handleCloseModal();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to save");
      }
    } catch (error) {
      console.error(error);
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };


  const handleEdit = (row) => {
    setFormData({
      id: row.id,
      layer_id: row.layer_id || "",
      layer_group: row.layer_group || "",
      layer_display_name: row.layer_display_name || "",
      layer_url: row.layer_url || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/map_layer_list/${id}/delete/`,
        { method: "DELETE" }
      );

      if (response.ok) {
        alert("Deleted successfully!");
        fetchMapLayers();
      } else {
        alert("Delete failed");
      }
    } catch (error) {
      console.error(error);
      alert("Network error");
    }
  };


  const handleAddNew = () => {
    setFormData({
      id: "",
      layer_id: "",
      layer_group: "",
      layer_display_name: "",
      layer_url: "",
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  // Define columns for the datatable
  const columns = [
    {
      name: "ID",
      selector: row => row.id,
      sortable: true,
      width: "80px",
    },
    {
      name: "Layer ID",
      selector: row => row.layer_id || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Group",
      selector: row => row.layer_group || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Display Name",
      selector: row => row.layer_display_name || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "URL",
      selector: row => row.layer_url || "-",
      sortable: false,
      wrap: true,
      cell: row => (
        <a 
          href={row.layer_url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-truncate d-block"
          style={{ maxWidth: "200px" }}
        >
          {row.layer_url || "-"}
        </a>
      ),
    },
    {
      name: "Created At",
      selector: row => new Date(row.created_at).toLocaleDateString(),
      sortable: true,
      width: "120px",
    },
    {
      name: "Actions",
      cell: row => (
        <div className="d-flex gap-2">
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => handleEdit(row)}
            title="Edit"
          >
            <FontAwesomeIcon icon={faEdit} />
          </button>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => handleDelete(row.id)}
            title="Delete"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
      ),
      width: "120px",
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];

  // Custom styles for responsive datatable
  const customStyles = {
    rows: {
      style: {
        minHeight: "60px",
      },
    },
    headCells: {
      style: {
        fontWeight: "bold",
        fontSize: "14px",
        backgroundColor: "#f8f9fa",
      },
    },
    cells: {
      style: {
        fontSize: "14px",
      },
    },
  };

  // Responsive breakpoints for datatable
  const responsiveTableStyles = {
    table: {
      style: {
        display: "table",
        width: "100%",
      },
    },
    tableWrapper: {
      style: {
        display: "block",
        width: "100%",
        overflowX: "auto",
      },
    },
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 mt-2 border-bottom">
        <h1 className="h2" style={{ marginBottom: 0 }}>
          Map Layer List
        </h1>
      </div>

      <div
        className="form-group"
      >
        <div className="row">
          <div className="col-12">
            <div className="card shadow-sm dashboard-card">
              <div className="card-body">
                <h5 className="card-title">
                  <button
                    className="btn btn-success"
                    onClick={handleAddNew}
                  >
                    <FontAwesomeIcon icon={faPlus} className="me-2" />
                    Add New Map Layer
                  </button>
                </h5>
                
                <div className="table-responsive">
                  <DataTable
                    columns={columns}
                    data={layers}
                    progressPending={loading}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    customStyles={customStyles}
                    noDataComponent={<div className="p-3 text-center">No map layers found</div>}
                    persistTableHead
                    {...responsiveTableStyles}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Add/Edit Form */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {formData.id ? "Edit Map Layer" : "Add New Map Layer"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="layer_id" className="form-label">
                  Layer ID *
                </label>
                <input
                  type="text"
                  id="layer_id"
                  name="layer_id"
                  className="form-control"
                  placeholder="Enter layer ID"
                  value={formData.layer_id}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="layer_group" className="form-label">
                  Layer Group
                </label>
                <input
                  type="text"
                  id="layer_group"
                  name="layer_group"
                  className="form-control"
                  placeholder="Enter layer group"
                  value={formData.layer_group}
                  onChange={handleInputChange}
                />
              </div>

              <div className="col-md-12 mb-3">
                <label htmlFor="layer_display_name" className="form-label">
                  Display Name *
                </label>
                <input
                  type="text"
                  id="layer_display_name"
                  name="layer_display_name"
                  className="form-control"
                  placeholder="Enter display name"
                  value={formData.layer_display_name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="col-md-12 mb-3">
                <label htmlFor="layer_url" className="form-label">
                  Layer URL *
                </label>
                <input
                  type="url"
                  id="layer_url"
                  name="layer_url"
                  className="form-control"
                  placeholder="Enter layer URL"
                  value={formData.layer_url}
                  onChange={handleInputChange}
                  required
                />
                <small className="text-muted">
                  Enter the full URL of the map layer service
                </small>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button
                variant="secondary"
                onClick={handleCloseModal}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    />
                    {formData.id ? "Updating..." : "Adding..."}
                  </>
                ) : (
                  formData.id ? "Update" : "Add"
                )}
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MapLayerList;
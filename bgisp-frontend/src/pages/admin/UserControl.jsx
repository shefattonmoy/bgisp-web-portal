import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faEdit,
  faTrash,
  faToggleOn,
  faToggleOff,
  faExclamationTriangle,
  faSave,
  faTimes,
  faCheck,
  faXmark
} from "@fortawesome/free-solid-svg-icons";
import useAuthRedirect from '../../hooks/authRedirect';
import Select from 'react-select';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export default function UserControlPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [organizations, setOrganizations] = useState([]);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const navigate = useNavigate();

  // Redirect if user is not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = 'User Control Panel';
    fetchUsers();
    fetchOrganizations();
  }, []);

  // Fetch all users (excluding superusers)
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/get_all_users/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const usersWithSerial = data.map((user, index) => ({
        ...user,
        serialNo: index + 1
      }));
      setUsers(usersWithSerial);
    } catch (error) {
      console.error("Error fetching users:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch organizations for dropdown
  const fetchOrganizations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/get_all_organization/`);
      if (response.ok) {
        const data = await response.json();
        setOrganizations(data);
      }
    } catch (error) {
      console.error("Error fetching organizations:", error);
    }
  };

  // Toggle user status
  const toggleUserStatus = async (userId, currentStatus) => {
    setUpdatingStatus(userId);
    try {
      const token = localStorage.getItem('access_token');
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      
      const response = await fetch(`${API_BASE_URL}/update_user_status/${userId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ user_status: newStatus })
      });

      if (response.ok) {
        const result = await response.json();
        setUsers(users.map(user => 
          user.id === userId ? { ...user, user_status: newStatus } : user
        ));
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update user status');
      }
    } catch (error) {
      console.error("Error updating user status:", error);
      setError("Failed to update user status: " + error.message);
      fetchUsers();
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Open edit modal
  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditFormData({
      user_category: user.user_category,
      user_role: user.user_role === 'FP' ? 'Focal Person' : 
                user.user_role === 'MOD' ? 'Moderator' : user.user_role,
      mobile_no: user.mobile_no,
      organization_id: user.organization_id
    });
    setShowEditModal(true);
  };

  // Open delete confirmation modal
  const handleDeleteClick = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  // Delete user function
  const deleteUser = async () => {
    if (!selectedUser) return;
    
    setDeletingUser(selectedUser.id);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/delete_user/${selectedUser.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        
        // Remove user from local state
        setUsers(users.filter(user => user.id !== selectedUser.id));
        
        // Show success message
        setError(null);
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedUser(null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete user');
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      setError("Failed to delete user: " + error.message);
    } finally {
      setDeletingUser(null);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle select changes
  const handleSelectChange = (name, selectedOption) => {
    setEditFormData(prev => ({
      ...prev,
      [name]: selectedOption ? selectedOption.value : ''
    }));
  };

  // Save edited user details
  const saveUserDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/update_user_details/${selectedUser.id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editFormData)
      });

      if (response.ok) {
        setUsers(users.map(user => 
          user.id === selectedUser.id ? { 
            ...user, 
            user_category: editFormData.user_category,
            user_role: editFormData.user_role === 'Focal Person' ? 'FP' : 
                      editFormData.user_role === 'Moderator' ? 'MOD' : editFormData.user_role,
            mobile_no: editFormData.mobile_no,
            org_name: organizations.find(org => org.id === editFormData.organization_id)?.org_name || user.org_name
          } : user
        ));
        setShowEditModal(false);
        setSelectedUser(null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update user details');
      }
    } catch (error) {
      console.error("Error updating user details:", error);
      setError(error.message);
    }
  };

  // Filter users based on search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) {
      return users;
    }

    const query = searchQuery.toLowerCase();
    return users.filter(user =>
      user.username.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      (user.mobile_no && user.mobile_no.toLowerCase().includes(query)) ||
      user.org_name.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  // Define columns for the data table
  const columns = [
    {
      name: "SL No.",
      selector: (row) => row.serialNo || "",
      sortable: true,
      width: "80px",
      center: true,
    },
    {
      name: "Name",
      selector: (row) => row.username || "",
      sortable: true,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Email",
      selector: (row) => row.email || "",
      sortable: true,
      wrap: true,
      minWidth: "200px",
    },
    {
      name: "Mobile No",
      selector: (row) => row.mobile_no || "N/A",
      sortable: true,
      wrap: true,
      minWidth: "130px",
    },
    {
      name: "Organization",
      selector: (row) => row.org_name || "N/A",
      sortable: true,
      wrap: true,
      minWidth: "150px",
    },
    {
      name: "Status",
      cell: (row) => (
        <button
          className={`btn btn-sm ${row.user_status === 'active' ? 'btn-success' : 'btn-secondary'}`}
          onClick={() => toggleUserStatus(row.id, row.user_status)}
          title={`Click to ${row.user_status === 'active' ? 'deactivate' : 'activate'}`}
          disabled={updatingStatus === row.id}
        >
          {updatingStatus === row.id ? (
            <div className="spinner-border spinner-border-sm me-1" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          ) : (
            <FontAwesomeIcon 
              icon={row.user_status === 'active' ? faToggleOn : faToggleOff} 
              className="me-1" 
            />
          )}
          {row.user_status === 'active' ? 'Active' : 'Inactive'}
        </button>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      width: "130px",
      center: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <div className="btn-group" role="group">
          <button
            className="btn btn-sm btn-primary me-1"
            onClick={() => handleEdit(row)}
            title="Edit User"
          >
            <FontAwesomeIcon icon={faEdit} />
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => handleDeleteClick(row)}
            title="Delete User"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      width: "100px",
      center: true,
    },
  ];

  // Clean custom styles for the table
  const customStyles = {
    headRow: {
      style: {
        backgroundColor: "#f8f9fa",
        color: "#212529",
        fontWeight: "bold",
        minHeight: "52px",
      },
    },
    headCells: {
      style: {
        padding: "12px 8px",
        fontSize: "14px",
        fontWeight: "bold",
      },
    },
    cells: {
      style: {
        padding: "12px 8px",
        fontSize: "14px",
      },
    },
    rows: {
      style: {
        minHeight: "48px",
        "&:nth-child(even)": {
          backgroundColor: "#f8f9fa",
        },
        "&:hover": {
          backgroundColor: "#e9ecef",
        },
      },
    },
    pagination: {
      style: {
        backgroundColor: "#f8f9fa",
        padding: "12px",
      },
    },
  };

  // Select options
  const userCategoryOptions = [
    { value: 'BBS', label: 'BBS' },
    { value: 'External', label: 'External' }
  ];

  const userRoleOptions = [
    { value: 'Moderator', label: 'Moderator' },
    { value: 'Focal Person', label: 'Focal Person' }
  ];

  const organizationOptions = organizations.map(org => ({
    value: org.id,
    label: org.org_name
  }));

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 mt-2 border-bottom">
        <h1 className="h2" style={{ marginBottom: 0 }}>User Control Panel</h1>
      </div>

      <div className="form-group" style={{ overflowY: 'auto', overflowX: 'hidden', maxHeight: '75vh' }}>
        <div className="row">
          <div className="col-lg-12 col-md-12 col-sm-12 mb-4">
            <div className="card shadow-sm dashboard-card" style={{ minHeight: '300px' }}>
              <div className="card-body">
                {/* Search Bar */}
                <div className="search-container mb-4 d-flex justify-content-end align-items-center">
                  <div className="input-group" style={{ width: '300px' }}>
                    <span className="input-group-text">
                      <FontAwesomeIcon icon={faSearch} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ outline: "none", boxShadow: "none" }}
                    />
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <div className="alert alert-danger d-flex align-items-center mb-3" role="alert">
                    <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                    <div>Error: {error}</div>
                  </div>
                )}

                {/* Data Table */}
                <div className="table-responsive">
                  <DataTable
                    columns={columns}
                    data={filteredUsers}
                    progressPending={loading}
                    pagination
                    paginationServer={false}
                    paginationPerPage={10}
                    paginationRowsPerPageOptions={[10, 25, 50, 75, 100]}
                    customStyles={customStyles}
                    responsive
                    striped
                    highlightOnHover
                    persistTableHead
                    fixedHeader
                    fixedHeaderScrollHeight="500px"
                    noDataComponent={
                      <div className="text-center py-4">
                        {searchQuery
                          ? "No matching users found"
                          : "No users available"}
                      </div>
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">Edit User: {selectedUser.username}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">User Category</label>
                    <Select
                      options={userCategoryOptions}
                      value={userCategoryOptions.find(opt => opt.value === editFormData.user_category)}
                      onChange={(selected) => handleSelectChange('user_category', selected)}
                      placeholder="Select Category"
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">User Role</label>
                    <Select
                      options={userRoleOptions}
                      value={userRoleOptions.find(opt => opt.value === editFormData.user_role)}
                      onChange={(selected) => handleSelectChange('user_role', selected)}
                      placeholder="Select Role"
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Mobile Number</label>
                    <input
                      type="text"
                      className="form-control"
                      name="mobile_no"
                      value={editFormData.mobile_no || ''}
                      onChange={handleInputChange}
                      placeholder="Enter mobile number"
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Organization</label>
                    <Select
                      options={organizationOptions}
                      value={organizationOptions.find(opt => opt.value === editFormData.organization_id)}
                      onChange={(selected) => handleSelectChange('organization_id', selected)}
                      placeholder="Select Organization"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  <FontAwesomeIcon icon={faTimes} className="me-1" />
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={saveUserDetails}>
                  <FontAwesomeIcon icon={faSave} className="me-1" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirm User Deletion</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="alert alert-warning" role="alert">
                  <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                  <strong>Warning:</strong> This action cannot be undone!
                </div>
                <p>Are you sure you want to delete the user <strong>"{selectedUser.username}"</strong>?</p>
                <div className="user-details">
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Organization:</strong> {selectedUser.org_name}</p>
                  <p><strong>Status:</strong> {selectedUser.user_status}</p>
                </div>
                <p className="text-muted mt-3">
                  This will permanently remove the user from both the authentication system and user details database.
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)} disabled={deletingUser === selectedUser.id}>
                  <FontAwesomeIcon icon={faXmark} className="me-1" />
                  Cancel
                </button>
                <button type="button" className="btn btn-danger" onClick={deleteUser} disabled={deletingUser === selectedUser.id}>
                  {deletingUser === selectedUser.id ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-1" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faCheck} className="me-1" />
                      Delete User
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
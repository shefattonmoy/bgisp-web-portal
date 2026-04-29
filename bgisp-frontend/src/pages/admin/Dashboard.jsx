import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, 
  faChartLine, 
  faUser, 
  faCog, 
  faBell, 
  faEnvelope,
  faSearch
} from '@fortawesome/free-solid-svg-icons';

const Dashboard = () => {
  const username = "JohnDoe"; // Replace with dynamic username if needed

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Fixed Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
        <div className="container-fluid">
          <a className="navbar-brand" href="#">
            <FontAwesomeIcon icon={faChartLine} className="me-2" />
            Dashboard
          </a>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarSupportedContent"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarSupportedContent">
            <div className="d-flex ms-auto my-2 my-lg-0">
              <div className="input-group">
                <input 
                  className="form-control" 
                  type="search" 
                  placeholder="Search..." 
                  aria-label="Search"
                />
                <button className="btn btn-light" type="button">
                  <FontAwesomeIcon icon={faSearch} />
                </button>
              </div>
            </div>
            
            <ul className="navbar-nav ms-3">
              <li className="nav-item dropdown">
                <a 
                  className="nav-link dropdown-toggle" 
                  href="#" 
                  id="navbarDropdown" 
                  role="button" 
                  data-bs-toggle="dropdown"
                >
                  <FontAwesomeIcon icon={faBell} className="me-1" />
                  <span className="badge bg-danger rounded-pill">3</span>
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><a className="dropdown-item" href="#">Notification 1</a></li>
                  <li><a className="dropdown-item" href="#">Notification 2</a></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><a className="dropdown-item" href="#">View all</a></li>
                </ul>
              </li>
              
              <li className="nav-item dropdown">
                <a 
                  className="nav-link dropdown-toggle" 
                  href="#" 
                  id="navbarDropdown" 
                  role="button" 
                  data-bs-toggle="dropdown"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="me-1" />
                  <span className="badge bg-danger rounded-pill">5</span>
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><a className="dropdown-item" href="#">Message 1</a></li>
                  <li><a className="dropdown-item" href="#">Message 2</a></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><a className="dropdown-item" href="#">View all</a></li>
                </ul>
              </li>
              
              <li className="nav-item dropdown">
                <a 
                  className="nav-link dropdown-toggle d-flex align-items-center" 
                  href="#" 
                  id="navbarDropdown" 
                  role="button" 
                  data-bs-toggle="dropdown"
                >
                  <FontAwesomeIcon icon={faUser} className="me-1" />
                  <span>{username}</span>
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><a className="dropdown-item" href="#">Profile</a></li>
                  <li><a className="dropdown-item" href="#">Settings</a></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><a className="dropdown-item" href="#">Logout</a></li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-grow-1" >
        <div className="container-fluid mt-3">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-2 d-none d-lg-block bg-light sidebar">
              <div className="position-sticky pt-3">
                <ul className="nav flex-column">
                  <li className="nav-item">
                    <a className="nav-link active" href="#">
                      <FontAwesomeIcon icon={faHome} className="me-2" />
                      Home
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" href="#">
                      <FontAwesomeIcon icon={faChartLine} className="me-2" />
                      Analytics
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" href="#">
                      <FontAwesomeIcon icon={faUser} className="me-2" />
                      Users
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" href="#">
                      <FontAwesomeIcon icon={faCog} className="me-2" />
                      Settings
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            
            {/* Main Content Area */}
            <main className="col-lg-10 px-md-4" style={{ 
                marginTop: '56px', // Navbar height (default Bootstrap navbar height)
                marginBottom: '60px', // Footer height
                overflowY: 'auto',
                maxHeight: 'calc(100vh - 56px - 60px)' // 100vh - navbar - footer
            }}>
              <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                <h1 className="h2">Dashboard Overview</h1>
              </div>
              
              {/* Dashboard Cards */}
              <div className="row">
                <div className="col-md-6 col-lg-3 mb-4">
                  <div className="card text-white bg-primary">
                    <div className="card-body">
                      <h5 className="card-title">Total Users</h5>
                      <h2 className="card-text">1,024</h2>
                      <p className="card-text">+12% from last month</p>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 col-lg-3 mb-4">
                  <div className="card text-white bg-success">
                    <div className="card-body">
                      <h5 className="card-title">Revenue</h5>
                      <h2 className="card-text">$24,500</h2>
                      <p className="card-text">+8% from last month</p>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 col-lg-3 mb-4">
                  <div className="card text-white bg-warning">
                    <div className="card-body">
                      <h5 className="card-title">Pending Orders</h5>
                      <h2 className="card-text">56</h2>
                      <p className="card-text">-3% from last month</p>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 col-lg-3 mb-4">
                  <div className="card text-white bg-danger">
                    <div className="card-body">
                      <h5 className="card-title">Issues</h5>
                      <h2 className="card-text">12</h2>
                      <p className="card-text">+2 from yesterday</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Charts Section */}
              <div className="row mb-4">
                <div className="col-lg-8">
                  <div className="card">
                    <div className="card-header">
                      <h5>Sales Overview</h5>
                    </div>
                    <div className="card-body">
                      <div className="chart-placeholder" style={{ height: '300px' }}>
                        <p className="text-center text-muted py-5">Chart will be displayed here</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-lg-4">
                  <div className="card">
                    <div className="card-header">
                      <h5>Recent Activity</h5>
                    </div>
                    <div className="card-body">
                      <ul className="list-group list-group-flush">
                        <li className="list-group-item">New user registered</li>
                        <li className="list-group-item">Order #1234 completed</li>
                        <li className="list-group-item">Server maintenance</li>
                        <li className="list-group-item">New product added</li>
                        <li className="list-group-item">System updated</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Recent Orders Table */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5>Recent Orders</h5>
                </div>
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-striped table-hover">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Status</th>
                          <th>Amount</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>#12345</td>
                          <td>John Smith</td>
                          <td><span className="badge bg-success">Completed</span></td>
                          <td>$120.00</td>
                          <td>2023-06-15</td>
                        </tr>
                        <tr>
                          <td>#12346</td>
                          <td>Jane Doe</td>
                          <td><span className="badge bg-warning">Pending</span></td>
                          <td>$75.50</td>
                          <td>2023-06-14</td>
                        </tr>
                        <tr>
                          <td>#12347</td>
                          <td>Robert Johnson</td>
                          <td><span className="badge bg-danger">Cancelled</span></td>
                          <td>$230.00</td>
                          <td>2023-06-13</td>
                        </tr>
                        <tr>
                          <td>#12348</td>
                          <td>Emily Davis</td>
                          <td><span className="badge bg-success">Completed</span></td>
                          <td>$95.25</td>
                          <td>2023-06-12</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Fixed Footer */}
      <footer className="footer mt-auto py-3 bg-dark text-white fixed-bottom">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-6 text-center text-md-start">
              <span className="text-muted">© 2023 Dashboard. All rights reserved.</span>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <a href="#" className="text-white me-2">Privacy Policy</a>
              <a href="#" className="text-white me-2">Terms of Service</a>
              <a href="#" className="text-white">Contact Us</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
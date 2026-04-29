// src/pages/geocode_management/GeoHomePage.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/App.css';
import '../../styles/Home.css';
import Header from './layouts/GeoManagementHeader';
import Footer from './layouts/GeoManagementFooter';
import { FaEdit, FaChartBar } from 'react-icons/fa';

function HomePage() {
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Geocode Tabular";
    }, []);

    // Static data for the table
    const tableData = [
        { type: "Division", count: 8, landArea: 34190400, riverArea: 1456000, forestArea: 5678900 },
        { type: "District", count: 64, landArea: 33678400, riverArea: 1423000, forestArea: 5123400 },
        { type: "City Corporation", count: 12, landArea: 1567800, riverArea: 89200, forestArea: 234500 },
        { type: "Upazila", count: 495, landArea: 32895600, riverArea: 1389000, forestArea: 4876500 },
        { type: "Municipality", count: 330, landArea: 12456700, riverArea: 456800, forestArea: 1567800 },
        { type: "Union", count: 4554, landArea: 31234500, riverArea: 1345600, forestArea: 4234500 },
        { type: "Mouza", count: 87345, landArea: 28945600, riverArea: 1234500, forestArea: 3890123 },
        { type: "Village", count: 187319, landArea: null, riverArea: null, forestArea: null },
    ];

    const formatNumber = (num) => {
        if (num === null) return "-";
        return num.toLocaleString('en-BD');
    };

    // Navigation handlers
    const handleCorrectionClick = () => {
        navigate('/geocode-correction');
    };

    const handleReportsClick = () => {
        navigate('/geocode-reports');
    };

    return (
        <div className="home-container">
            {/* Import Header */}
            <Header />
    
            {/* Main Content */}
            <main className="main-content">
                <div className="content-grid">
                    {/* Left Content */}
                    <div className="left-content">
                        <div className="hero-section">
                            <h2 className="hero-title">In short, <span className="text-gradient">Geocode</span></h2>
                            <p className="hero-description">  
                                BD Geocode is a geographic code or location identifier for Bangladesh that converts the country’s administrative areas or addresses into a unique code.  
                                These codes are generally used by the government, data systems, health information platforms, and other digital services to accurately identify location-based information.
                            </p>
                            
                            {/* Thumbnail Buttons */}
                            <div className="thumbnail-buttons">
                                <button className="thumbnail-button correction-button" onClick={handleCorrectionClick}>
                                    <div className="thumbnail-icon">
                                        <FaEdit size={24} />
                                    </div>
                                    <span className="thumbnail-text">Create & Correction</span>
                                </button>
                                
                                <button className="thumbnail-button report-button" onClick={handleReportsClick}>
                                    <div className="thumbnail-icon">
                                        <FaChartBar size={24} />
                                    </div>
                                    <span className="thumbnail-text">View Reports</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Right Content - Statistics Table */}
                   <div className="right-content">
                    <div className="statistics-table-container">
                        <h2 className="table-title">The Entire Country at a Glance</h2>
                        
                        <div className="table-wrapper">
                            <table className="statistics-table">
                                <thead>
                                    <tr>
                                        <th>Type</th>
                                        <th>Count</th>
                                        <th>Land (acres)</th>
                                        <th>River (acres)</th>
                                        <th>Forest (acres)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tableData.map((row, index) => (
                                        <tr 
                                            key={index} 
                                            className={index % 2 === 0 ? 'row-even' : 'row-odd'}
                                        >
                                            <td>{row.type}</td>
                                            <td className="text-center">{formatNumber(row.count)}</td>
                                            <td className="text-right">{formatNumber(row.landArea)}</td>
                                            <td className="text-right">{formatNumber(row.riverArea)}</td>
                                            <td className="text-right">{formatNumber(row.forestArea)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                </div>
            </main>

            {/* Import Footer */}
            <Footer />
        </div>
    );
}

export default HomePage;
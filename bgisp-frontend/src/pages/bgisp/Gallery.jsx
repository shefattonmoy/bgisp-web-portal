import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faExpand,
} from "@fortawesome/free-solid-svg-icons";

import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

const GalleryPage = () => {
  useEffect(() => {
    document.title = "Gallery";
  }, []);

  const [galleryData, setGalleryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const navigate = useNavigate();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(3);

  // Use the translations hook
  const { language, toggleLanguage, t, translations } = useTranslations();


  // Fetch gallery data from backend
  useEffect(() => {
    const fetchGalleryData = async () => {
      try {
        setLoading(true);
        const langParam = language === "BN" ? "bn" : "en";
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/get_gallery/?lang=${langParam}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setGalleryData(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching gallery data:", error);
        setError("Failed to load gallery images. Please try again later.");
        setLoading(false);
        setGalleryData([]);
      }
    };

    fetchGalleryData();
  }, [language]); // Re-fetch when language changes

  // Function to determine image position based on index (alternating pattern)
  const getImagePosition = (index) => {
    return index % 3 === 0 || index % 3 === 2 ? "top" : "down";
  };

  // Function to get background color based on index (3-color pattern)
  const getCardBackground = (index) => {
    const colors = [
      "linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)", // Light blue
      "linear-gradient(135deg, #ffffff 0%, #f0f9eb 100%)", // Light green
      "linear-gradient(135deg, #ffffff 0%, #fef6e7 100%)", // Light orange
    ];
    return colors[index % 3];
  };

  // Get current items for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = galleryData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(galleryData.length / itemsPerPage);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Generate page numbers for pagination (show only 5 pages)
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      pageNumbers.push(1);

      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 2) {
        endPage = 3;
      }

      if (currentPage >= totalPages - 1) {
        startPage = totalPages - 2;
      }

      if (startPage > 2) {
        pageNumbers.push('...');
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      if (endPage < totalPages - 1) {
        pageNumbers.push('...');
      }

      pageNumbers.push(totalPages);
    }

    return pageNumbers;
  };

  // Handle previous page
  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Handle next page
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Handle image click to view larger
  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  // Close image modal
  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div className="homepage">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Main Content */}
      <div className="px-md-5 px-3 mt-5 content-section">
        {/* Gallery Card Section */}
        <div className="card shadow-lg border-0">
          <div className="card-header bg-light text-black py-3">
            <h4 className="mb-0 fw-semibold">{t.gallery}</h4>
          </div>
          <div className="card-body gallery-card-body p-4">
            {/* Error message */}
            {error && (
              <div
                className="alert alert-warning alert-dismissible fade show"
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

            {/* Showing items info */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="text-muted">
                Showing {indexOfFirstItem + 1}-
                {Math.min(indexOfLastItem, galleryData.length)} of{" "}
                {galleryData.length} images
              </div>
            </div>

            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-teal" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : galleryData.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-muted">No gallery images found.</p>
              </div>
            ) : (
              <div className="row g-4">
                {currentItems.map((image, index) => {
                  const imagePosition = getImagePosition(index);
                  const cardBackground = getCardBackground(index);
                  const imageUrl = image.image ? `${import.meta.env.VITE_API_BASE_URL}${image.image}` : "https://via.placeholder.com/300x200/008080/FFFFFF?text=No+Image";

                  return (
                    <div
                      key={image.id}
                      className="col-12 col-md-6 col-lg-4"
                    >
                      <div
                        className="card h-100 border-0 shadow-sm gallery-card"
                        style={{
                          background: cardBackground,
                          borderRadius: '16px',
                          overflow: 'hidden',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        {/* Image - positioned based on index */}
                        <div
                          className={`text-center ${imagePosition === "down" ? "pt-4 order-2" : "pb-4"}`}
                        >
                          <div
                            className="gallery-image-container"
                            style={{
                              position: 'relative',
                              overflow: 'hidden',
                              borderRadius: '12px',
                              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                              cursor: 'pointer',
                              margin: '0 auto',
                              width: '90%'
                            }}
                            onClick={() => handleImageClick(image)}
                          >
                            <img
                              src={imageUrl}
                              className="gallery-img"
                              alt={image.title}
                              style={{
                                width: '100%',
                                height: '250px',
                                objectFit: 'cover',
                                transition: 'transform 0.3s ease'
                              }}
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/300x200/008080/FFFFFF?text=Image+Not+Found";
                              }}
                            />
                            <div className="image-overlay" style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              background: 'rgba(0, 128, 128, 0.7)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              opacity: 0,
                              transition: 'opacity 0.3s ease'
                            }}>
                              <FontAwesomeIcon icon={faExpand} size="2x" color="white" />
                            </div>
                          </div>
                        </div>

                        {/* Info */}
                        <div
                          className={`card-body text-center ${imagePosition === "down" ? "order-1" : ""}`}
                        >
                          <h5 className="card-title text-teal fw-bold">
                            {image.title}
                          </h5>

                          <p className="card-text mb-3 text-muted">
                            {image.short_details || "No description available"}
                          </p>

                          <div
                            className="d-flex flex-wrap justify-content-center gap-2 mt-3"
                          >
                            <button
                              className="btn btn-sm btn-teal d-flex align-items-center"
                              onClick={() => handleImageClick(image)}
                            >
                              <FontAwesomeIcon icon={faExpand} className="me-1" />
                              {t.viewImage}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Controls */}
            {galleryData.length > itemsPerPage && (
              <div className="d-flex justify-content-center mt-5">
                <nav aria-label="Page navigation">
                  <ul className="pagination pagination-teal">
                    <li
                      className={`page-item ${currentPage === 1 ? "disabled" : ""
                        }`}
                    >
                      <button
                        className="page-link"
                        onClick={handlePrevPage}
                        aria-label="Previous"
                      >
                        <span aria-hidden="true">&laquo;</span>
                      </button>
                    </li>

                    {getPageNumbers().map((number, index) => (
                      <li
                        key={index}
                        className={`page-item ${number === '...' ? 'disabled' : ''
                          } ${currentPage === number ? "active" : ""}`}
                      >
                        <button
                          className="page-link"
                          onClick={() => typeof number === 'number' && paginate(number)}
                          disabled={number === '...'}
                        >
                          {number}
                        </button>
                      </li>
                    ))}

                    <li
                      className={`page-item ${currentPage === totalPages ? "disabled" : ""
                        }`}
                    >
                      <button
                        className="page-link"
                        onClick={handleNextPage}
                        aria-label="Next"
                      >
                        <span aria-hidden="true">&raquo;</span>
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{selectedImage.title}</h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <div className="modal-body text-center">
                <img
                  src={selectedImage.image ? `${import.meta.env.VITE_API_BASE_URL}${selectedImage.image}` : "https://via.placeholder.com/800x600/008080/FFFFFF?text=No+Image"}
                  alt={selectedImage.title}
                  style={{ width: '100%', borderRadius: '8px' }}
                />
                <p className="mt-3 text-muted">{selectedImage.short_details || "No description available"}</p>
                <div className="text-muted small">
                  Added on: {new Date(selectedImage.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Footer */}
      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      <style jsx>{`
        .gallery-card {
          border-radius: 16px;
          transition: all 0.3s ease;
          overflow: hidden;
        }

        .gallery-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15) !important;
        }

        .gallery-image-container:hover .gallery-img {
          transform: scale(1.05);
        }

        .gallery-image-container:hover .image-overlay {
          opacity: 1;
        }

        .card-header {
            border-bottom: none;
          }
            
        .bg-card {
          background: linear-gradient(to right, #008080, #20b2aa) !important;
        }

        .btn-teal {
          background-color: #008080;
          border-color: #008080;
          color: white;
        }

        .btn-teal:hover {
          background-color: #006666;
          border-color: #006666;
          color: white;
        }

        .text-teal {
          color: #008080 !important;
        }

        /* Pagination Styles */
        .pagination-teal .page-item .page-link {
          color: #008080;
          border: 1px solid #dee2e6;
          margin: 0 2px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .pagination-teal .page-item.active .page-link {
          background: linear-gradient(to right, #008080, #20b2aa);
          border-color: #008080;
          color: white;
          transform: scale(1.05);
          box-shadow: 0 4px 8px rgba(0, 128, 128, 0.3);
        }

        .pagination-teal .page-item:not(.active) .page-link:hover {
          background-color: #e9f5f5;
          border-color: #008080;
          transform: translateY(-2px);
        }

        .pagination-teal .page-item.disabled .page-link {
          color: #6c757d;
          pointer-events: none;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .gallery-card {
            margin-bottom: 1.5rem;
          }

          .gallery-img {
            height: 200px !important;
          }

          .content-section {
            padding-left: 15px;
            padding-right: 15px;
          }
        }

        @media (max-width: 576px) {
          .gallery-img {
            height: 180px !important;
          }

          /* Reset order for mobile view */
          .order-1,
          .order-2 {
            order: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default GalleryPage;
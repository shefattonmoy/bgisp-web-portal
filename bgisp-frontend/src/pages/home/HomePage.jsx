// src/pages/home/HomePage.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faPhone,
  faBuilding,
  faInfoCircle,
  faConciergeBell,
  faMap,
  faUsers,
  faSignInAlt,
  faDollarSign,
  faHandshake,
  faGlobe,
  faBullseye,
  faEye,
  faChartLine,
  faLink,
  faEnvelope,
  faLocationDot,
  faArrowRight,
  faCalendarAlt,
  faMicrophone,
  faUserGroup,
  faLayerGroup,
  faMapMarkedAlt,
  faProjectDiagram,
  faLightbulb,
  faDatabase,
  faShareAlt,
  faCubes,
  faNewspaper,
  faClock,
  faTags,
  faHandsHelping,
  faBuildingUser,
  faHeartbeat,
  faFireExtinguisher,
  faAmbulance,
  faShieldAlt,
  faPhoneAlt,
  faComments,
  faMailBulk,
  faHeadset,
  faQrcode,
  faPaperPlane,
  faGavel,
  faFileAlt,
  faClock as faClockRegular,
  faChartBar,
  faCalendarWeek,
  faCalendarDay,
  faUsers as faUsersIcon,
} from "@fortawesome/free-solid-svg-icons";
import "../../styles/HomePage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

import slider_img_1 from "../../assets/slider_images/slider1.png";
import slider_img_2 from "../../assets/slider_images/slider2.png";
import slider_img_3 from "../../assets/slider_images/slider3.png";
import slider_img_4 from "../../assets/slider_images/slider4.png";

// Partner logo imports (replace with actual logo paths)
import partnerLogo1 from "../../assets/partners/partner1.png";
import partnerLogo2 from "../../assets/partners/partner2.png";
import partnerLogo3 from "../../assets/partners/partner3.png";
import partnerLogo4 from "../../assets/partners/partner4.png";
import partnerLogo5 from "../../assets/partners/partner5.png";
import partnerLogo6 from "../../assets/partners/partner6.png";
import partnerLogo7 from "../../assets/partners/partner7.png";
import partnerLogo8 from "../../assets/partners/partner8.png";
import { FaDiagnoses } from "react-icons/fa";

const HomePage = () => {
  useEffect(() => {
    document.title = "Home";
  }, []);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [brandText, setBrandText] = useState("Bangladesh GIS Platform");
  const [activeNewsTab, setActiveNewsTab] = useState("latest");
  const [hoveredNewsItem, setHoveredNewsItem] = useState(null);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [currentPartnerIndex, setCurrentPartnerIndex] = useState(0);
  const [contactFormStatus, setContactFormStatus] = useState(null);
  const navigate = useNavigate();

  // Use the translations hook
  const { language, toggleLanguage, t, translations } = useTranslations();

  // Visitor tracking states
  const [visitorCounts, setVisitorCounts] = useState({
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    total: 0,
    unique: 0,
  });

  // Sample News Data
  const newsItems = [
    {
      id: 1,
      title: "BGISP Launches New Geospatial Data Portal",
      date: "March 15, 2026",
      category: "Announcement",
      excerpt:
        "The Bangladesh GIS Platform has launched a new integrated geospatial data portal to provide seamless access to national mapping resources.",
      image: slider_img_1,
      link: "/news/1",
    },
    {
      id: 2,
      title: "National GIS Workshop 2026 Announced",
      date: "March 10, 2026",
      category: "Workshop",
      excerpt:
        "Join us for the annual National GIS Workshop focusing on advanced spatial analysis techniques and data integration strategies.",
      image: slider_img_2,
      link: "/news/2",
    },
    {
      id: 3,
      title: "Partnership with International Geospatial Society",
      date: "March 5, 2026",
      category: "Partnership",
      excerpt:
        "BGISP announces a strategic partnership with the International Geospatial Society to enhance global collaboration.",
      image: slider_img_3,
      link: "/news/3",
    },
    {
      id: 4,
      title: "New Training Program on GIS Fundamentals",
      date: "February 28, 2026",
      category: "Training",
      excerpt:
        "Registration now open for the comprehensive GIS fundamentals training program for government officials.",
      image: slider_img_4,
      link: "/news/4",
    },
  ];

  // Sample Events Data
  const eventsItems = [
    {
      id: 1,
      title: "International GIS Conference 2026",
      date: "April 20-22, 2026",
      time: "9:00 AM - 5:00 PM",
      location: "Dhaka, Bangladesh",
      description:
        "Annual international conference bringing together GIS experts from around the world.",
      type: "Conference",
      link: "/events/1",
    },
    {
      id: 2,
      title: "Webinar: Geospatial Data Standards",
      date: "April 5, 2026",
      time: "3:00 PM - 4:30 PM",
      location: "Online",
      description:
        "Learn about the latest geospatial data standards and implementation strategies.",
      type: "Webinar",
      link: "/events/2",
    },
    {
      id: 3,
      title: "Data Governance Workshop",
      date: "April 12, 2026",
      time: "10:00 AM - 4:00 PM",
      location: "BBS Auditorium, Dhaka",
      description:
        "Hands-on workshop on data governance frameworks for geospatial information.",
      type: "Workshop",
      link: "/events/3",
    },
  ];

  // Partners Data
  const partners = [
    {
      id: 1,
      name: "World Bank Group",
      logo: partnerLogo1,
      description:
        "Global partnership for sustainable development and poverty reduction",
      type: "Strategic Partner",
      website: "https://www.worldbank.org",
    },
    {
      id: 2,
      name: "United Nations Development Programme",
      logo: partnerLogo2,
      description:
        "Leading UN agency on sustainable development goals implementation",
      type: "Development Partner",
      website: "https://www.undp.org",
    },
    {
      id: 3,
      name: "ESRI",
      logo: partnerLogo3,
      description: "Global leader in GIS software and geospatial technology",
      type: "Technology Partner",
      website: "https://www.esri.com",
    },
    {
      id: 4,
      name: "Google Earth Engine",
      logo: partnerLogo4,
      description:
        "Cloud-based platform for planetary-scale environmental data analysis",
      type: "Technology Partner",
      website: "https://earthengine.google.com",
    },
    {
      id: 5,
      name: "ICIMOD",
      logo: partnerLogo5,
      description:
        "Regional intergovernmental learning and knowledge sharing centre",
      type: "Knowledge Partner",
      website: "https://www.icimod.org",
    },
    {
      id: 6,
      name: "USAID",
      logo: partnerLogo6,
      description: "Leading international development agency",
      type: "Development Partner",
      website: "https://www.usaid.gov",
    },
    {
      id: 7,
      name: "Asian Development Bank",
      logo: partnerLogo7,
      description: "Promoting social and economic development in Asia",
      type: "Strategic Partner",
      website: "https://www.adb.org",
    },
    {
      id: 8,
      name: "JICA",
      logo: partnerLogo8,
      description: "Japan's leading development cooperation agency",
      type: "Development Partner",
      website: "https://www.jica.go.jp",
    },
  ];

  // Visitor Stats Data - Replacing Emergency Numbers
  const visitorStatsItems = [
    {
      id: 1,
      name: "today",
      label: "Today",
      icon: faCalendarDay,
      color: "#1a73e8",
      bgColor: "#e8f0fe",
    },
    {
      id: 2,
      name: "thisWeek",
      label: "This Week",
      icon: faCalendarWeek,
      color: "#e63946",
      bgColor: "#ffe8e8",
    },
    {
      id: 3,
      name: "thisMonth",
      label: "This Month",
      icon: faCalendarAlt,
      color: "#2ecc71",
      bgColor: "#e8f8f0",
    },
    {
      id: 4,
      name: "total",
      label: "Total Visits",
      icon: faChartBar,
      color: "#e84393",
      bgColor: "#fce4ec",
    },
  ];

  // Quick Links Data
  const quickLinks = [
    { name: "Map Viewer", path: "/map-viewer", icon: faMap },
    { name: "Data Viewer", path: "/data-viewer", icon: faDatabase },
    { name: "Geoportal", path: "/geoportal", icon: faGlobe },
    { name: "Gallery", path: "/gallery", icon: faNewspaper },
    { name: "Focal Points", path: "/focal-points", icon: faUsers },
    { name: "Metadata", path: "/metadata", icon: faInfoCircle },
  ];

  // Important Links Data
  const importantLinks = [
    { name: "Terms & Conditions", path: "/terms", icon: faFileAlt || faLink },
    { name: "Privacy Policy", path: "/privacy", icon: faShieldAlt },
    { name: "Feedback", path: "/feedback", icon: faComments },
    { name: "FAQ", path: "/faq", icon: faHeadset },
    { name: "Support", path: "/support", icon: faHeadset },
  ];

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setBrandText("BGISP");
      } else if (window.innerWidth < 1400) {
        setBrandText("Bangladesh GIS Platform");
      } else {
        setBrandText("Bangladesh GIS Platform");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Track visitor on homepage load
  useEffect(() => {
    const trackVisitor = async () => {
      const lastTrackedDate = localStorage.getItem("visitor_tracked_date");
      const today = new Date().toDateString();

      if (lastTrackedDate === today) {
        fetchVisitorCounts();
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/track-visit/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          console.log("Visit tracked:", data.ip_address);
          localStorage.setItem("visitor_tracked_date", today);
          fetchVisitorCounts();
        }
      } catch (error) {
        console.error("Failed to track visit:", error);
      }
    };

    trackVisitor();
  }, []);

  // Fetch visitor counts
  const fetchVisitorCounts = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/visitor-count/`,
      );
      if (response.ok) {
        const data = await response.json();
        setVisitorCounts({
          today: data.visitors_today,
          thisWeek: data.visitors_this_week,
          thisMonth: data.visitors_this_month,
          total: data.total_visits,
          unique: data.unique_visitors,
        });
      }
    } catch (error) {
      console.error("Failed to fetch visitor counts:", error);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactFormStatus("sending");
    // Simulate API call
    setTimeout(() => {
      setContactFormStatus("success");
      setTimeout(() => setContactFormStatus(null), 3000);
      e.target.reset();
    }, 1000);
  };

  const slides = [
    {
      id: 1,
      image: slider_img_1,
      title: t.bannerTitle1,
      description: t.bannerDesc1,
    },
    {
      id: 2,
      image: slider_img_2,
      title: t.bannerTitle2,
      description: t.bannerDesc2,
    },
    {
      id: 3,
      image: slider_img_3,
      title: t.bannerTitle3,
      description: t.bannerDesc3,
    },
    {
      id: 4,
      image: slider_img_4,
      title: t.bannerTitle4,
      description: t.bannerDesc4,
    },
  ];

  const statistics = [
    {
      id: 1,
      value: "280",
      label: "Map",
      icon: faMap,
      path: "/map-viewer",
      color: "#008080",
      bgGradient: "linear-gradient(135deg, #e0f2f1, #b2dfdb)",
    },
    {
      id: 2,
      value: "36",
      label: "Services",
      icon: faConciergeBell,
      path: "/services",
      color: "#2c3e50",
      bgGradient: "linear-gradient(135deg, #e8eaf6, #c5cae9)",
    },
    {
      id: 3,
      value: "24",
      label: "Metadata",
      icon: faProjectDiagram,
      path: "/metadata",
      color: "#e67e22",
      bgGradient: "linear-gradient(135deg, #fef9e7, #fdebd0)",
    },
    {
      id: 4,
      value: "18",
      label: "Insight",
      icon: faLightbulb,
      path: "/insights",
      color: "#8e44ad",
      bgGradient: "linear-gradient(135deg, #f4ecf7, #e8daef)",
    },
    {
      id: 5,
      value: "15",
      label: "Data",
      icon: faDatabase,
      path: "/data-viewer",
      color: "#e74c3c",
      bgGradient: "linear-gradient(135deg, #fdedec, #fadbd8)",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  // Auto-rotate events carousel
  useEffect(() => {
    const eventInterval = setInterval(() => {
      setCurrentEventIndex((prevIndex) => (prevIndex + 1) % eventsItems.length);
    }, 4000);
    return () => clearInterval(eventInterval);
  }, [eventsItems.length]);

  // Auto-rotate partners carousel
  useEffect(() => {
    const partnerInterval = setInterval(() => {
      setCurrentPartnerIndex(
        (prevIndex) => (prevIndex + 1) % Math.ceil(partners.length / 4),
      );
    }, 5000);
    return () => clearInterval(partnerInterval);
  }, [partners.length]);

  const displayedNews =
    activeNewsTab === "latest" ? newsItems.slice(0, 3) : eventsItems;

  // Get visible partners based on screen size
  const getVisiblePartners = () => {
    const start = currentPartnerIndex * 4;
    return partners.slice(start, start + 4);
  };

  // Helper to get visitor count value
  const getVisitorCount = (name) => {
    switch (name) {
      case "today":
        return visitorCounts.today;
      case "thisWeek":
        return visitorCounts.thisWeek;
      case "thisMonth":
        return visitorCounts.thisMonth;
      case "total":
        return visitorCounts.total;
      default:
        return 0;
    }
  };

  return (
    <div className="homepage">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      <div className="main-content-container pt-4">
        {/* About BGISP Section with Slider on the Right */}
        <div className="about-slider-section">
          <div className="about-slider-row">
            {/* Left Side - About BGISP */}
            <div className="about-content-col">
              <div className="about-bgisp-wrapper">
                <div className="about-header">
                  <div className="about-icon-wrapper">
                    <FontAwesomeIcon icon={faDatabase} className="about-icon" />
                  </div>
                  <h2 className="about-title">{t.aboutBgisp}</h2>
                </div>
                <div className="about-description">
                  <p className="about-text">{t.aboutBgispDesc1}</p>
                  <p className="about-text">{t.aboutBgispDesc2}</p>
                  <p className="about-text">{t.aboutBgispDesc3}</p>
                  <p className="about-text">{t.aboutBgispDesc4}</p>
                </div>
              </div>
            </div>

            {/* Right Side - Image Slider */}
            <div className="slider-content-col">
              <div className="mini-slider-container">
                <div
                  id="aboutSlider"
                  className="carousel slide mini-slider"
                  data-bs-ride="carousel"
                >
                  <div className="carousel-indicators">
                    {slides.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        data-bs-target="#aboutSlider"
                        data-bs-slide-to={index}
                        className={index === currentSlide ? "active" : ""}
                        aria-current={index === currentSlide ? "true" : "false"}
                        aria-label={`Slide ${index + 1}`}
                      ></button>
                    ))}
                  </div>
                  <div className="carousel-inner">
                    {slides.map((slide, index) => (
                      <div
                        key={slide.id}
                        className={`carousel-item ${index === currentSlide ? "active" : ""}`}
                      >
                        <img
                          src={slide.image}
                          className="d-block w-100 slider-img"
                          alt={`Slide ${slide.id}`}
                        />
                        <div className="carousel-caption">
                          <h5>{slide.title}</h5>
                          <p>{slide.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    className="carousel-control-prev"
                    type="button"
                    data-bs-target="#aboutSlider"
                    data-bs-slide="prev"
                  >
                    <span
                      className="carousel-control-prev-icon"
                      aria-hidden="true"
                    ></span>
                    <span className="visually-hidden">Previous</span>
                  </button>
                  <button
                    className="carousel-control-next"
                    type="button"
                    data-bs-target="#aboutSlider"
                    data-bs-slide="next"
                  >
                    <span
                      className="carousel-control-next-icon"
                      aria-hidden="true"
                    ></span>
                    <span className="visually-hidden">Next</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Objective Section with Enhanced Statistics */}
        <div className="container-fluid py-5 objective-section">
          <div className="row g-4 align-items-stretch px-2">
            <div className="col-lg-6 mb-4 mb-lg-0 d-flex">
              <div className="objective-content-wrapper w-100">
                <div className="objective-header">
                  <div className="icon-wrapper-large">
                    <FontAwesomeIcon
                      icon={faBullseye}
                      className="objective-icon-large"
                    />
                  </div>
                  <h2 className="objective-title-large">{t.objective}</h2>
                </div>
                <p className="objective-text-large">{t.objectiveText}</p>
              </div>
            </div>
            <div className="col-lg-6 d-flex">
              <div className="statistics-grid w-100">
                {statistics.map((stat) => (
                  <div
                    key={stat.id}
                    className="statistic-card clickable"
                    onClick={() => navigate(stat.path)}
                    role="button"
                    tabIndex={0}
                    onKeyPress={(e) => e.key === "Enter" && navigate(stat.path)}
                  >
                    <div
                      className="statistic-icon-wrapper"
                      style={{ background: stat.bgGradient }}
                    >
                      <FontAwesomeIcon
                        icon={stat.icon}
                        className="statistic-icon"
                        style={{ color: stat.color }}
                      />
                    </div>
                    <div className="statistic-content">
                      <h3
                        className="statistic-value"
                        style={{ color: stat.color }}
                      >
                        {stat.value}
                      </h3>
                      <p className="statistic-label">{stat.label}</p>
                    </div>
                    <div className="statistic-hover-effect"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mission and Vision Section */}
        <div className="container-fluid py-5 mission-vision-section">
          <div className="row px-4">
            <div className="col-lg-6 mission-column">
              <div className="mission-vision-content">
                <div className="text-center mb-4">
                  <FontAwesomeIcon
                    icon={faEye}
                    className="mission-vision-icon"
                  />
                  <h3 className="mt-3">{t.mission}</h3>
                  <div className="title-underline mx-auto"></div>
                </div>
                <p className="text-center">{t.missionText}</p>
              </div>
            </div>

            <div className="col-lg-6 vision-column">
              <div className="mission-vision-content">
                <div className="text-center mb-4">
                  <FontAwesomeIcon
                    icon={faGlobe}
                    className="mission-vision-icon"
                  />
                  <h3 className="mt-3">{t.vision}</h3>
                  <div className="title-underline mx-auto"></div>
                </div>
                <p className="text-center">{t.visionText}</p>
              </div>
            </div>
          </div>
        </div>

        {/* News and Events Section - Dynamic & Stylish */}
        <div className="news-events-section">
          <div className="section-header">
            <div className="section-icon-wrapper">
              <FontAwesomeIcon icon={faNewspaper} className="section-icon" />
            </div>
            <h2 className="section-title">{t.newsAndEvents}</h2>
            <Link to="/news" className="view-all-link">
              {t.viewAll}{" "}
              <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
            </Link>
          </div>

          <div className="news-events-tabs">
            <button
              className={`tab-btn ${activeNewsTab === "latest" ? "active" : ""}`}
              onClick={() => setActiveNewsTab("latest")}
            >
              <FontAwesomeIcon icon={faTags} className="me-2" />
              {t.latestNews}
            </button>
            <button
              className={`tab-btn ${activeNewsTab === "upcoming" ? "active" : ""}`}
              onClick={() => setActiveNewsTab("upcoming")}
            >
              <FontAwesomeIcon icon={faCalendarAlt} className="me-2" />
              {t.upcomingEvents}
            </button>
          </div>

          <div className="news-events-content">
            {activeNewsTab === "latest" ? (
              <div className="news-grid">
                {newsItems.slice(0, 3).map((news, index) => (
                  <div
                    key={news.id}
                    className="news-card"
                    onMouseEnter={() => setHoveredNewsItem(news.id)}
                    onMouseLeave={() => setHoveredNewsItem(null)}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="news-image-wrapper">
                      <img
                        src={news.image}
                        alt={news.title}
                        className="news-image"
                      />
                      <div className="news-category">{news.category}</div>
                    </div>
                    <div className="news-body">
                      <div className="news-date">
                        <FontAwesomeIcon icon={faClock} className="me-1" />
                        {news.date}
                      </div>
                      <h3 className="news-title">{news.title}</h3>
                      <p className="news-excerpt">{news.excerpt}</p>
                      <Link to={news.link} className="news-read-more">
                        {t.readMore}{" "}
                        <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="events-carousel-container">
                <div className="events-carousel">
                  {eventsItems.map((event, index) => (
                    <div
                      key={event.id}
                      className={`event-item ${index === currentEventIndex ? "active" : ""}`}
                      style={{
                        display: index === currentEventIndex ? "block" : "none",
                      }}
                    >
                      <div className="event-card-large">
                        <div className="event-date-badge">
                          <span className="event-day">
                            {event.date.split(",")[0].split("-")[0]}
                          </span>
                          <span className="event-month">
                            {event.date.split(",")[0].split("-")[1]}
                          </span>
                        </div>
                        <div className="event-details">
                          <h3 className="event-title">{event.title}</h3>
                          <div className="event-meta">
                            <span>
                              <FontAwesomeIcon
                                icon={faCalendarAlt}
                                className="me-1"
                              />{" "}
                              {event.date}
                            </span>
                            <span>
                              <FontAwesomeIcon
                                icon={faClock}
                                className="me-1"
                              />{" "}
                              {event.time}
                            </span>
                            <span>
                              <FontAwesomeIcon
                                icon={faLocationDot}
                                className="me-1"
                              />{" "}
                              {event.location}
                            </span>
                          </div>
                          <p className="event-description">
                            {event.description}
                          </p>
                          <div className="event-type">{event.type}</div>
                          <Link to={event.link} className="event-register-btn">
                            {t.registerNow}{" "}
                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="ms-2"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="events-indicators">
                  {eventsItems.map((_, index) => (
                    <button
                      key={index}
                      className={`event-indicator ${index === currentEventIndex ? "active" : ""}`}
                      onClick={() => setCurrentEventIndex(index)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Our Partners Section - Dynamic & Modern */}
        <div className="partners-section">
          <div className="partners-header">
            <div className="partners-icon-wrapper">
              <FontAwesomeIcon
                icon={faHandsHelping}
                className="partners-icon"
              />
            </div>
            <h2 className="partners-title">{t.ourPartners}</h2>
          </div>

          <div className="partners-carousel-container">
            <div className="partners-grid">
              {getVisiblePartners().map((partner, index) => (
                <div
                  key={partner.id}
                  className="partner-card"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="partner-logo-wrapper">
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="partner-logo"
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/150x100?text=Logo";
                      }}
                    />
                  </div>
                  <div className="partner-info">
                    <h3 className="partner-name">{partner.name}</h3>
                    <span className="partner-type">{partner.type}</span>
                    <p className="partner-description">{partner.description}</p>
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="partner-link"
                    >
                      Learn More{" "}
                      <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Partner Carousel Controls */}
            {partners.length > 4 && (
              <div className="partners-carousel-controls">
                <button
                  className="partner-carousel-btn prev"
                  onClick={() =>
                    setCurrentPartnerIndex((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentPartnerIndex === 0}
                >
                  <FontAwesomeIcon icon={faArrowRight} className="rotate-180" />
                </button>
                <div className="partner-dots">
                  {Array.from({ length: Math.ceil(partners.length / 4) }).map(
                    (_, idx) => (
                      <button
                        key={idx}
                        className={`partner-dot ${idx === currentPartnerIndex ? "active" : ""}`}
                        onClick={() => setCurrentPartnerIndex(idx)}
                      />
                    ),
                  )}
                </div>
                <button
                  className="partner-carousel-btn next"
                  onClick={() =>
                    setCurrentPartnerIndex((prev) =>
                      Math.min(Math.ceil(partners.length / 4) - 1, prev + 1),
                    )
                  }
                  disabled={
                    currentPartnerIndex === Math.ceil(partners.length / 4) - 1
                  }
                >
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Dynamic Footer Section */}
      <footer className="modern-footer">
        <div className="footer-wave-top">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path
              d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
              className="wave-fill"
            ></path>
          </svg>
        </div>

        <div className="footer-main">
          <div className="footer-container">
            {/* Column 1: Contact Us - Modern Form */}
            <div className="footer-column contact-column">
              <div className="footer-column-header">
                <div className="footer-icon-wrapper">
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="footer-header-icon"
                  />
                </div>
                <h3>{t.contactUs}</h3>
              </div>

              <form onSubmit={handleContactSubmit} className="contact-form">
                <div className="form-group">
                  <input type="text" placeholder={t.name} required />
                  <FontAwesomeIcon icon={faUserGroup} className="input-icon" />
                </div>
                <div className="form-group">
                  <input type="email" placeholder={t.email} required />
                  <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
                </div>
                <div className="form-group">
                  <textarea
                    rows="3"
                    placeholder={t.message}
                    required
                  ></textarea>
                  <FontAwesomeIcon
                    icon={faComments}
                    className="input-icon textarea-icon"
                  />
                </div>
                <button type="submit" className="submit-btn">
                  {contactFormStatus === "sending" ? (
                    <>
                      Sending <span className="loader"></span>
                    </>
                  ) : (
                    <>
                      {t.sendMessage}{" "}
                      <FontAwesomeIcon icon={faPaperPlane} className="ms-2" />
                    </>
                  )}
                </button>
                {contactFormStatus === "success" && (
                  <div className="form-success">{t.sendMessageSuccess}</div>
                )}
                {contactFormStatus === "error" && (
                  <div className="form-error">{t.sendMessageError}</div>
                )}
              </form>

              <div className="contact-info">
                <div className="contact-info-item">
                  <FontAwesomeIcon icon={faLocationDot} />
                  <span>Parishankhyan Bhaban, E-27/A, Agargaon, Sher-e-Bangla Nagar, Dhaka-1207, Bangladesh</span> 
                </div>
                <div className="contact-info-item">
                  <FontAwesomeIcon icon={faPhone} />
                  <span>+88-02-55007056</span>
                </div>
                <div className="contact-info-item">
                  <FontAwesomeIcon icon={faEnvelope} />
                  <span>info@bgisp.gov.bd</span>
                </div>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="footer-column">
              <div className="footer-column-header">
                <div className="footer-icon-wrapper small">
                  <FontAwesomeIcon
                    icon={faLink}
                    className="footer-header-icon"
                  />
                </div>
                <h3>{t.quickLinks}</h3>
              </div>
              <ul className="footer-links">
                {quickLinks.map((link, idx) => (
                  <li key={idx}>
                    <Link to={link.path}>
                      <FontAwesomeIcon icon={link.icon} className="link-icon" />
                      <span>{link.name}</span>
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="link-arrow"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Important Links */}
            <div className="footer-column">
              <div className="footer-column-header">
                <div className="footer-icon-wrapper small">
                  <FontAwesomeIcon
                    icon={faShieldAlt}
                    className="footer-header-icon"
                  />
                </div>
                <h3>{t.importantLinks}</h3>
              </div>
              <ul className="footer-links">
                {importantLinks.map((link, idx) => (
                  <li key={idx}>
                    <Link to={link.path}>
                      <FontAwesomeIcon icon={link.icon} className="link-icon" />
                      <span>{link.name}</span>
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="link-arrow"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Visitor Count - Replaces Emergency Numbers */}
            <div className="footer-column emergency-column">
              <div className="footer-column-header">
                <div className="footer-icon-wrapper emergency-icon">
                  <FontAwesomeIcon
                    icon={faUsersIcon}
                    className="footer-header-icon"
                  />
                </div>
                <h3>Visitor Count</h3>
              </div>
              <div className="emergency-numbers-grid">
                {visitorStatsItems.map((stat) => (
                  <div
                    key={stat.id}
                    className="emergency-card"
                    style={{
                      borderLeftColor: stat.color,
                      backgroundColor: stat.bgColor,
                    }}
                  >
                    <div
                      className="emergency-icon-wrapper"
                      style={{ backgroundColor: stat.color }}
                    >
                      <FontAwesomeIcon icon={stat.icon} />
                    </div>
                    <div className="emergency-details">
                      <span className="emergency-name">{stat.label}</span>
                      <span
                        className="emergency-number"
                        style={{ color: stat.color }}
                      >
                        {getVisitorCount(stat.name)}
                      </span>
                    </div>
                    <div
                      className="emergency-pulse"
                      style={{ backgroundColor: stat.color }}
                    ></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-container">
            <div className="copyright">
              <p>
                {t.copyright} {t.developed}{" "}
                <span className="developer-name">CEGIS</span>
              </p>
            </div>

            <div className="social-links">
              <a href="#" className="social-link">
                <FontAwesomeIcon icon={faBuilding} />
              </a>
              <a href="#" className="social-link">
                <FontAwesomeIcon icon={faShareAlt} />
              </a>
              <a href="#" className="social-link">
                <FontAwesomeIcon icon={faGlobe} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .homepage {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .main-content-container {
          flex: 1;
          padding-top: 20px;
          padding-bottom: 70px;
          padding-left: 180px;
          padding-right: 180px;
        }

        /* About BGISP Section with Slider - Equal Height Layout */
        .about-slider-section {
          width: 100%;
          margin-bottom: 3rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 20px;
          padding: 2.5rem;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.08);
        }

        .about-slider-row {
          display: flex;
          align-items: stretch;
          gap: 2.5rem;
        }

        .about-content-col {
          flex: 1;
          display: flex;
        }

        .slider-content-col {
          flex: 1;
          display: flex;
          align-items: stretch;
        }

        .about-bgisp-wrapper {
          padding: 1rem;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .mini-slider-container {
          width: 100%;
          height: 100%;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
        }

        .mini-slider {
          height: 100%;
          border-radius: 16px;
        }

        .mini-slider .carousel-inner,
        .mini-slider .carousel-item {
          height: 100%;
        }

        .mini-slider .slider-img {
          height: 100% !important;
          min-height: 400px;
          object-fit: cover;
        }

        .about-header {
          display: flex;
          align-items: center;
          gap: 1.2rem;
          margin-bottom: 1.8rem;
        }

        .about-icon-wrapper {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, #008080, #70d3d3);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 25px rgba(0, 128, 128, 0.25);
        }

        .about-icon {
          font-size: 1.8rem;
          color: white;
        }

        .about-title {
          font-size: 2.2rem;
          font-weight: 800;
          color: #2c3e50;
          margin: 0;
          background: linear-gradient(135deg, #008080, #004d4d);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          position: relative;
        }

        .about-title::after {
          content: "";
          position: absolute;
          bottom: -8px;
          left: 0;
          width: 60px;
          height: 3px;
          background: linear-gradient(90deg, #008080, #70d3d3);
          border-radius: 3px;
        }

        .about-description {
          margin-bottom: 1rem;
          flex: 1;
        }

        .about-text {
          font-size: 1.05rem;
          line-height: 1.8;
          color: #495057;
          margin-bottom: 1.2rem;
          padding-left: 1.2rem;
          border-left: 3px solid rgba(0, 128, 128, 0.2);
        }

        .mini-slider .carousel-caption {
          background: linear-gradient(
            to top,
            rgba(0, 0, 0, 0.8),
            rgba(0, 0, 0, 0.4),
            transparent
          );
          left: 0;
          right: 0;
          bottom: 0;
          padding: 1.5rem;
          text-align: left;
          border-radius: 0 0 16px 16px;
        }

        .mini-slider .carousel-caption h5 {
          font-size: 1.3rem;
          font-weight: 700;
          margin-bottom: 0.3rem;
          color: white;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .mini-slider .carousel-caption p {
          font-size: 0.9rem;
          opacity: 0.95;
          margin-bottom: 0;
          text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.3);
        }

        .mini-slider .carousel-indicators button {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          margin: 0 4px;
          background-color: rgba(255, 255, 255, 0.7);
          border: 2px solid transparent;
        }

        .mini-slider .carousel-indicators button.active {
          background-color: #008080;
          transform: scale(1.2);
          border-color: white;
        }

        .mini-slider .carousel-control-prev,
        .mini-slider .carousel-control-next {
          width: 40px;
          height: 40px;
          background: rgba(0, 128, 128, 0.7);
          border-radius: 50%;
          top: 50%;
          transform: translateY(-50%);
          opacity: 0;
          margin: 0 10px;
        }

        .mini-slider:hover .carousel-control-prev,
        .mini-slider:hover .carousel-control-next {
          opacity: 1;
        }

        /* Objective Section - Enhanced with equal height and clickable stats */
        .objective-section {
          background: linear-gradient(135deg, #e6e7e7 0%, #f0f5fa 100%);
          border-radius: 15px;
          margin: 2rem 0;
        }

        .row.g-4 {
          margin-right: -1rem;
          margin-left: -1rem;
        }

        .row.g-4 > [class*="col-"] {
          padding-right: 1rem;
          padding-left: 1rem;
        }

        .objective-content-wrapper {
          padding: 0.5rem 2rem;
          background: white;
          border-radius: 15px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .objective-header {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .icon-wrapper-large {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #008080, #70d3d3);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 15px 30px rgba(0, 128, 128, 0.3);
        }

        .objective-icon-large {
          font-size: 1.5rem;
          color: white;
        }

        .objective-title-large {
          font-size: 2.5rem;
          font-weight: 800;
          color: #2c3e50;
          margin: 0;
          line-height: 1.2;
          background: linear-gradient(135deg, #008080, #004d4d);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .objective-text-large {
          font-size: 1.2rem;
          line-height: 1.8;
          color: #495057;
          margin-bottom: 0;
        }

        /* Statistics Grid - Enhanced, clickable, stylish */
        .statistics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          padding: 1rem;
          height: 100%;
          align-content: center;
        }

        .statistic-card {
          background: white;
          border-radius: 15px;
          padding: 2rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 1.5rem;
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(0, 128, 128, 0.1);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }

        .statistic-card.clickable {
          cursor: pointer;
        }

        .statistic-card:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 20px 35px rgba(0, 0, 0, 0.12);
          border-color: rgba(0, 128, 128, 0.3);
        }

        .statistic-card:active {
          transform: translateY(-2px) scale(0.98);
        }

        .statistic-icon-wrapper {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }

        .statistic-card:hover .statistic-icon-wrapper {
          transform: scale(1.1) rotate(5deg);
        }

        .statistic-icon {
          font-size: 2rem;
          transition: all 0.3s ease;
        }

        .statistic-card:hover .statistic-icon {
          filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.2));
        }

        .statistic-content {
          flex: 1;
        }

        .statistic-value {
          font-size: 2.5rem;
          font-weight: 800;
          margin: 0;
          line-height: 1.2;
          transition: all 0.3s ease;
        }

        .statistic-card:hover .statistic-value {
          transform: scale(1.05);
          display: inline-block;
        }

        .statistic-label {
          font-size: 1rem;
          color: #6c757d;
          margin: 0;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .statistic-hover-effect {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, #008080, #70d3d3);
          transform: translateX(-100%);
          transition: transform 0.4s ease;
        }

        .statistic-card:hover .statistic-hover-effect {
          transform: translateX(0);
        }

        /* Mission Vision Section */
        .title-underline {
          height: 3px;
          width: 80px;
          background: linear-gradient(to right, #008080, #70d3d3);
          margin: 0 auto;
        }

        .mission-vision-section {
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          border-radius: 15px;
          color: #2c3e50;
          border-top: 1px solid #eaeaea;
          border-bottom: 1px solid #eaeaea;
        }

        .mission-column {
          background: linear-gradient(
            135deg,
            rgba(248, 249, 250, 0.9) 0%,
            rgba(207, 210, 252, 0.9) 100%
          );
          padding: 4rem 2rem;
          border-right: 1px solid #eaeaea;
        }

        .vision-column {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.9) 0%,
            rgba(206, 228, 250, 0.9) 100%
          );
          padding: 4rem 2rem;
        }

        .mission-vision-content {
          max-width: 600px;
          margin: 0 auto;
        }

        .mission-vision-icon {
          font-size: 3rem;
          color: #008080;
        }

        /* ========== NEWS AND EVENTS SECTION ========== */
        .news-events-section {
          margin: 3rem 0;
          padding: 2rem;
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          border-radius: 24px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .section-icon-wrapper {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #008080, #70d3d3);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 1rem;
        }

        .section-icon {
          font-size: 1.5rem;
          color: white;
        }

        .section-title {
          font-size: 2rem;
          font-weight: 700;
          color: #2c3e50;
          margin: 0;
          background: linear-gradient(135deg, #008080, #004d4d);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          flex: 1;
        }

        .view-all-link {
          display: flex;
          align-items: center;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #008080, #006666);
          color: white;
          text-decoration: none;
          border-radius: 40px;
          font-weight: 500;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 128, 128, 0.3);
        }

        .view-all-link:hover {
          transform: translateX(5px);
          background: linear-gradient(135deg, #006666, #004d4d);
          color: white;
          box-shadow: 0 6px 16px rgba(0, 128, 128, 0.4);
        }

        .news-events-tabs {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border-bottom: 2px solid #e9ecef;
          padding-bottom: 0.5rem;
        }

        .tab-btn {
          display: flex;
          align-items: center;
          padding: 0.75rem 1.5rem;
          background: transparent;
          border: none;
          font-size: 1rem;
          font-weight: 600;
          color: #6c757d;
          cursor: pointer;
          transition: all 0.3s ease;
          border-radius: 40px;
        }

        .tab-btn:hover {
          color: #008080;
          background: rgba(0, 128, 128, 0.05);
        }

        .tab-btn.active {
          color: #008080;
          background: linear-gradient(
            135deg,
            rgba(0, 128, 128, 0.1),
            rgba(0, 128, 128, 0.05)
          );
          position: relative;
        }

        .tab-btn.active::after {
          content: "";
          position: absolute;
          bottom: -10px;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #008080, #70d3d3);
          border-radius: 3px;
        }

        /* News Grid */
        .news-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .news-card {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          transition: all 0.4s ease;
          animation: fadeInUp 0.6s ease forwards;
          opacity: 0;
        }

        .news-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .news-image-wrapper {
          position: relative;
          overflow: hidden;
          height: 200px;
        }

        .news-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .news-card:hover .news-image {
          transform: scale(1.05);
        }

        .news-category {
          position: absolute;
          top: 1rem;
          left: 1rem;
          background: linear-gradient(135deg, #008080, #70d3d3);
          color: white;
          padding: 0.3rem 1rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .news-body {
          padding: 1.5rem;
        }

        .news-date {
          font-size: 0.85rem;
          color: #6c757d;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
        }

        .news-title {
          font-size: 1.2rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.75rem;
          line-height: 1.4;
        }

        .news-excerpt {
          font-size: 0.9rem;
          color: #6c757d;
          line-height: 1.6;
          margin-bottom: 1.25rem;
        }

        .news-read-more {
          display: inline-flex;
          align-items: center;
          color: #008080;
          text-decoration: none;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .news-read-more:hover {
          gap: 0.5rem;
          color: #004d4d;
        }

        /* Events Carousel */
        .events-carousel-container {
          position: relative;
          padding: 1rem 0;
        }

        .events-carousel {
          min-height: 280px;
        }

        .event-item {
          animation: fadeIn 0.5s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .event-card-large {
          display: flex;
          gap: 2rem;
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(0, 128, 128, 0.1);
        }

        .event-date-badge {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 100px;
          background: linear-gradient(135deg, #f0f9f9, #e6f3f3);
          border-radius: 16px;
          padding: 1rem;
          text-align: center;
        }

        .event-day {
          font-size: 2.5rem;
          font-weight: 800;
          color: #008080;
          line-height: 1;
        }

        .event-month {
          font-size: 1rem;
          color: #6c757d;
          text-transform: uppercase;
          font-weight: 600;
        }

        .event-details {
          flex: 1;
        }

        .event-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 1rem;
        }

        .event-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-bottom: 1rem;
          font-size: 0.9rem;
          color: #6c757d;
        }

        .event-meta span {
          display: inline-flex;
          align-items: center;
        }

        .event-description {
          font-size: 1rem;
          color: #495057;
          line-height: 1.6;
          margin-bottom: 1.25rem;
        }

        .event-type {
          display: inline-block;
          background: rgba(0, 128, 128, 0.1);
          color: #008080;
          padding: 0.3rem 1rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 1.25rem;
        }

        .event-register-btn {
          display: inline-flex;
          align-items: center;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #008080, #006666);
          color: white;
          text-decoration: none;
          border-radius: 40px;
          font-weight: 500;
          transition: all 0.3s ease;
          border: none;
          cursor: pointer;
        }

        .event-register-btn:hover {
          transform: translateX(5px);
          background: linear-gradient(135deg, #006666, #004d4d);
          color: white;
        }

        .events-indicators {
          display: flex;
          justify-content: center;
          gap: 0.75rem;
          margin-top: 2rem;
        }

        .event-indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #dee2e6;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .event-indicator.active {
          width: 30px;
          border-radius: 10px;
          background: linear-gradient(90deg, #008080, #70d3d3);
        }

        /* ========== PARTNERS SECTION ========== */
        .partners-section {
          margin: 3rem 0;
          padding: 3rem 2rem;
          background: linear-gradient(135deg, #f0f9f9 0%, #e8f4f4 100%);
          border-radius: 24px;
          position: relative;
          overflow: hidden;
        }

        .partners-section::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #008080, #70d3d3, #008080);
          background-size: 200% 100%;
          animation: gradientShift 3s ease infinite;
        }

        @keyframes gradientShift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .partners-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .partners-icon-wrapper {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #008080, #70d3d3);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: 0 10px 30px rgba(0, 128, 128, 0.3);
          animation: pulse 2s ease infinite;
        }

        @keyframes pulse {
          0%,
          100% {
            transform: scale(1);
            box-shadow: 0 10px 30px rgba(0, 128, 128, 0.3);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 15px 40px rgba(0, 128, 128, 0.5);
          }
        }

        .partners-icon {
          font-size: 2rem;
          color: white;
        }

        .partners-title {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #008080, #004d4d);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 1rem;
        }

        .partners-carousel-container {
          position: relative;
          max-width: 1200px;
          margin: 0 auto;
        }

        .partners-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .partner-card {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          animation: fadeInUp 0.6s ease forwards;
          opacity: 0;
        }

        .partner-card:hover {
          transform: translateY(-10px) scale(1.02);
          box-shadow: 0 25px 50px rgba(0, 128, 128, 0.15);
        }

        .partner-logo-wrapper {
          padding: 2rem;
          background: linear-gradient(135deg, #f8f9fa, #ffffff);
          display: flex;
          align-items: center;
          justify-content: center;
          height: 180px;
          border-bottom: 1px solid rgba(0, 128, 128, 0.1);
        }

        .partner-logo {
          max-width: 100%;
          max-height: 100px;
          object-fit: contain;
          transition: transform 0.3s ease;
          filter: grayscale(0%);
        }

        .partner-card:hover .partner-logo {
          transform: scale(1.05);
        }

        .partner-info {
          padding: 1.5rem;
          text-align: center;
        }

        .partner-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.5rem;
        }

        .partner-type {
          display: inline-block;
          background: rgba(0, 128, 128, 0.1);
          color: #008080;
          padding: 0.2rem 0.8rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
        }

        .partner-description {
          font-size: 0.85rem;
          color: #6c757d;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .partner-link {
          display: inline-flex;
          align-items: center;
          color: #008080;
          text-decoration: none;
          font-size: 0.85rem;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .partner-link:hover {
          gap: 0.5rem;
          color: #004d4d;
        }

        .partners-carousel-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-top: 2rem;
        }

        .partner-carousel-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: white;
          border: 1px solid rgba(0, 128, 128, 0.2);
          color: #008080;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .partner-carousel-btn:hover:not(:disabled) {
          background: #008080;
          color: white;
          transform: scale(1.1);
        }

        .partner-carousel-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .rotate-180 {
          transform: rotate(180deg);
        }

        .partner-dots {
          display: flex;
          gap: 0.5rem;
        }

        .partner-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #dee2e6;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .partner-dot.active {
          width: 30px;
          border-radius: 10px;
          background: linear-gradient(90deg, #008080, #70d3d3);
        }

        /* ========== MODERN FOOTER STYLES ========== */
        .modern-footer {
          background: #ffffff;
          color: #4a5568;
          position: relative;
          border-top: 1px solid #e2e8f0;
          box-shadow: 0 -5px 20px rgba(0, 0, 0, 0.03);
        }

        .footer-wave-top {
          position: absolute;
          top: -2px;
          left: 0;
          width: 100%;
          overflow: hidden;
          line-height: 0;
          display: none;
        }

        .footer-wave-top svg {
          position: relative;
          display: block;
          width: calc(100% + 1.3px);
          height: 60px;
        }

        .wave-fill {
          fill: #ffffff;
        }

        .footer-main {
          padding: 4rem 0 2rem;
        }

        .footer-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2.5rem;
        }

        .footer-column-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          position: relative;
        }

        .footer-column-header h3 {
          font-size: 1.2rem;
          font-weight: 700;
          margin: 0;
          color: #2d3748;
          letter-spacing: 0.3px;
        }

        .footer-icon-wrapper {
          width: 40px;
          height: 40px;
          background: #f7fafc;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
          border: 1px solid #e2e8f0;
        }

        .footer-icon-wrapper.small {
          width: 36px;
          height: 36px;
        }

        .footer-icon-wrapper.emergency-icon {
          background: #f7fafc;
          animation: none;
        }

        .footer-header-icon {
          font-size: 1.1rem;
          color: #2d3748;
        }

        /* Contact Form Styles */
        .contact-form {
          margin-bottom: 1.5rem;
        }

        .form-group {
          position: relative;
          margin-bottom: 1rem;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 0.8rem 1rem 0.8rem 2.5rem;
          background: #f7fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          color: #2d3748;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #a0aec0;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(160, 174, 192, 0.1);
        }

        .form-group input::placeholder,
        .form-group textarea::placeholder {
          color: #a0aec0;
        }

        .input-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 0.9rem;
          color: #a0aec0;
        }

        .textarea-icon {
          top: 15px;
          transform: none;
        }

        .submit-btn {
          width: 100%;
          padding: 0.8rem;
          background: #2d3748;
          border: none;
          border-radius: 10px;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .submit-btn:hover {
          background: #1a202c;
          transform: translateY(-1px);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
        }

        .loader {
          width: 16px;
          height: 16px;
          border: 2px solid #ffffff;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          display: inline-block;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .form-success {
          margin-top: 0.8rem;
          padding: 0.5rem;
          background: #f0fff4;
          border-radius: 8px;
          text-align: center;
          font-size: 0.85rem;
          color: #38a169;
          border: 1px solid #c6f6d5;
        }

        .form-error {
          margin-top: 0.8rem;
          padding: 0.5rem;
          background: #fff5f5;
          border-radius: 8px;
          text-align: center;
          font-size: 0.85rem;
          color: #e53e3e;
          border: 1px solid #fed7d7;
        }

        .contact-info {
          margin-top: 1.5rem;
          padding-top: 1rem;
          border-top: 1px solid #e2e8f0;
        }

        .contact-info-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          margin-bottom: 0.8rem;
          font-size: 0.85rem;
          color: #4a5568;
        }

        .contact-info-item svg {
          color: #718096;
          width: 16px;
        }

        /* Footer Links */
        .footer-links {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .footer-links li {
          margin-bottom: 0.8rem;
        }

        .footer-links a {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          color: #4a5568;
          text-decoration: none;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          padding: 0.4rem 0;
        }

        .footer-links a:hover {
          color: #2d3748;
          transform: translateX(5px);
        }

        .footer-links .link-icon {
          width: 18px;
          opacity: 0.7;
          color: #718096;
        }

        .footer-links .link-arrow {
          margin-left: auto;
          font-size: 0.7rem;
          opacity: 0;
          transition: all 0.3s ease;
          color: #a0aec0;
        }

        .footer-links a:hover .link-arrow {
          opacity: 1;
          transform: translateX(3px);
          color: #2d3748;
        }

        /* Visitor Count Grid - Same styling as Emergency Numbers */
        .emergency-numbers-grid {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .emergency-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.7rem 1rem;
          border-radius: 10px;
          border-left: 3px solid;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          cursor: default;
          background: #f7fafc;
          border: 1px solid #e2e8f0;
          border-left-width: 3px;
        }

        .emergency-card:hover {
          transform: translateX(5px);
          background: #ffffff;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
        }

        .emergency-icon-wrapper {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 1rem;
        }

        .emergency-details {
          flex: 1;
        }

        .emergency-name {
          display: block;
          font-size: 0.8rem;
          font-weight: 500;
          color: #4a5568;
          margin-bottom: 0.2rem;
        }

        .emergency-number {
          font-size: 1rem;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .emergency-pulse {
          display: none;
        }

        /* Footer Bottom */
        .footer-bottom {
          background: #f7fafc;
          padding: 1.5rem 0;
          margin-top: 2rem;
          border-top: 1px solid #e2e8f0;
        }

        .footer-bottom-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .copyright p {
          margin: 0;
          font-size: 0.85rem;
          color: #718096;
        }

        .developer-name {
          color: #2d3748;
          font-weight: 600;
        }

        .social-links {
          display: flex;
          gap: 1rem;
        }

        .social-link {
          width: 34px;
          height: 34px;
          background: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4a5568;
          transition: all 0.3s ease;
          border: 1px solid #e2e8f0;
        }

        .social-link:hover {
          background: #edf2f7;
          color: #2d3748;
          transform: translateY(-2px);
        }

        /* Responsive Styles */
        @media (max-width: 1200px) {
          .main-content-container {
            padding-left: 80px;
            padding-right: 80px;
          }

          .about-title {
            font-size: 1.8rem;
          }

          .about-text {
            font-size: 0.95rem;
          }

          .news-grid {
            gap: 1.5rem;
          }

          .partners-grid {
            gap: 1.5rem;
          }

          .footer-container {
            grid-template-columns: repeat(2, 1fr);
            gap: 2rem;
          }
        }

        @media (max-width: 992px) {
          .main-content-container {
            padding-left: 40px;
            padding-right: 40px;
          }

          .about-slider-row {
            flex-direction: column;
          }

          .about-content-col,
          .slider-content-col {
            width: 100%;
          }

          .about-title {
            font-size: 2rem;
          }

          .mini-slider .slider-img {
            min-height: 300px !important;
          }

          .objective-title-large {
            font-size: 2.5rem;
          }

          .statistics-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1rem;
          }

          .statistic-card {
            padding: 1.5rem;
          }

          .statistic-value {
            font-size: 2rem;
          }

          .news-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .event-card-large {
            flex-direction: column;
            text-align: center;
          }

          .event-date-badge {
            align-self: center;
          }

          .event-meta {
            justify-content: center;
          }

          .partners-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .main-content-container {
            padding-left: 20px;
            padding-right: 20px;
          }

          .about-slider-section {
            padding: 1.5rem;
          }

          .about-header {
            flex-direction: column;
            text-align: center;
          }

          .about-title::after {
            left: 50%;
            transform: translateX(-50%);
            width: 80px;
          }

          .about-text {
            padding-left: 0;
            border-left: none;
            text-align: center;
          }

          .mission-column,
          .vision-column {
            padding: 2rem 1rem;
          }

          .mini-slider .slider-img {
            min-height: 250px !important;
          }

          .objective-header {
            flex-direction: column;
            text-align: center;
          }

          .objective-title-large {
            font-size: 2rem;
          }

          .icon-wrapper-large {
            width: 80px;
            height: 80px;
          }

          .objective-icon-large {
            font-size: 2.5rem;
          }

          .objective-text-large {
            font-size: 1rem;
          }

          .statistics-grid {
            grid-template-columns: 1fr;
          }

          .statistic-card {
            padding: 1.2rem;
          }

          .statistic-value {
            font-size: 1.8rem;
          }

          .news-grid {
            grid-template-columns: 1fr;
          }

          .section-header {
            flex-direction: column;
            text-align: center;
          }

          .section-title {
            font-size: 1.75rem;
          }

          .news-events-tabs {
            justify-content: center;
          }

          .partners-grid {
            grid-template-columns: 1fr;
          }

          .partners-title {
            font-size: 2rem;
          }

          .footer-container {
            grid-template-columns: 1fr;
            text-align: center;
          }

          .footer-column-header {
            justify-content: center;
          }

          .contact-info-item {
            justify-content: center;
          }

          .footer-links a {
            justify-content: center;
          }

          .footer-bottom-container {
            flex-direction: column;
            text-align: center;
          }
        }

        @media (max-width: 576px) {
          .mini-slider .carousel-caption {
            padding: 1rem;
          }

          .mini-slider .carousel-caption h5 {
            font-size: 1.1rem;
          }

          .mini-slider .carousel-caption p {
            font-size: 0.8rem;
          }

          .event-title {
            font-size: 1.2rem;
          }

          .event-meta {
            flex-direction: column;
            gap: 0.5rem;
            align-items: center;
          }

          .partner-logo-wrapper {
            height: 150px;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;

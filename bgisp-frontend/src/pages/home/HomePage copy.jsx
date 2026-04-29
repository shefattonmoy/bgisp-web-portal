import { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
} from '@fortawesome/free-solid-svg-icons';
import "../../styles/HomePage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";

import slider_img_1 from "../../assets/slider_images/slider1.png";
import slider_img_2 from "../../assets/slider_images/slider2.png";
import slider_img_3 from "../../assets/slider_images/slider3.png";
import slider_img_4 from "../../assets/slider_images/slider4.png";

const HomePage = () => {
  useEffect(() => {
    document.title = 'Home';
  }, []);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [brandText, setBrandText] = useState("Bangladesh GIS Platform");
  const [language, setLanguage] = useState("EN");
  const navigate = useNavigate();

  // Translations object
  const translations = {
    EN: {
      home: "Home",
      mapViewer: "Intregated Geoportal",
      organization: "Organization",
      committees: "Committees",
      technicalCommittee: "Technical Committee",
      executiveCommittee: "Executive Committee",
      tools: "Tools",
      dataViewer: "Data Viewer",
      integratedGeoportal: "Intregated Geoportal",
      dataDisseminate: "Data Dissemination",
      others: "Others",
      focalPersons: "Focal Points",
      gallery: "Gallery",
      metadata: "Metadata",
      geocodeMap: "Geocode Map",
      geocodeManagement: "Geocode Tabular",
      signIn: "Sign In",
      bannerTitle1: "National GIS Platform",
      bannerDesc1: "Empowering decision-making through geospatial intelligence and data",
      bannerTitle2: "Spatial Data Framework",
      bannerDesc2: "Building a comprehensive framework for national development planning",
      bannerTitle3: "Geospatial Innovation",
      bannerDesc3: "Fostering collaboration and innovation across government sectors",
      bannerTitle4: "Digital Bangladesh",
      bannerDesc4: "Transforming public governance through advanced geospatial technologies",
      learnMore: "Learn More",
      copyright: "Copyright © Bangladesh Bureau of Statistics. All rights reserved.",
      developed: " Developed by: ",
      aboutBgisp: "About BGISP",
      aboutBgispDesc1: "The Bangladesh GIS Platform (BGISP) is the centralized national initiative aimed at establishing a unified geospatial data infrastructure for Bangladesh.",
      aboutBgispDesc2: "Its vision is to create a single, coordinated national GIS platform to streamline mapping and spatial data activities across the country.",
      aboutBgispDesc3: "The primary mission is to foster collaboration among all GIS-related government offices, departments, and organizations to eliminate duplication of effort and prevent wastage of public resources.",
      aboutBgispDesc4: "The platform develops standardized guidelines for data archiving and sharing, provides technical support, and facilitates communication with international bodies.",
      objective: "Our Objective",
      objectiveText: "To establish a comprehensive national GIS platform that enables evidence-based decision making, promotes data-driven governance, and fosters innovation in spatial data management across all sectors of Bangladesh.",
      mission: "Our Mission",
      missionText: "To develop, maintain and promote the use of a standardized national geographic information infrastructure that facilitates data sharing, interoperability, and supports sustainable development goals across all government agencies and public institutions.",
      vision: "Our Vision",
      visionText: "To become a world-class spatial data infrastructure that empowers citizens, businesses and government with timely, accurate and accessible geographic information for a prosperous and digitally transformed Bangladesh.",
    },
    BN: {
      home: "হোম",
      mapViewer: "ইন্টিগ্রেটেড জিওপোর্টাল",
      organization: "সংগঠন",
      committees: "কমিটি",
      technicalCommittee: "প্রযুক্তিগত কমিটি",
      executiveCommittee: "নির্বাহী কমিটি",
      tools: "টুলস",
      dataViewer: "ডেটা দর্শক",
      integratedGeoportal: "সমন্বিত জিওপোর্টাল",
      dataDisseminate: "ডেটা প্রচার",
      others: "অন্যান্য",
      focalPersons: "ফোকাল পয়েন্ট",
      gallery: "গ্যালারি",
      metadata: "মেটাডেটা",
      geocodeMap: "জিওকোড মানচিত্র",
      geocodeManagement: "জিওকোড ট্যাবুলার",
      signIn: "সাইন ইন",
      bannerTitle1: "জাতীয় জিআইএস প্ল্যাটফর্ম",
      bannerDesc1: "ভৌগোলিক তথ্য এবং ডেটার মাধ্যমে সিদ্ধান্ত গ্রহণকে শক্তিশালী করা",
      bannerTitle2: "স্থানিক ডেটা অবকাঠামো",
      bannerDesc2: "জাতীয় উন্নয়ন পরিকল্পনার জন্য একটি ভিত্তি গড়ে তোলা",
      bannerTitle3: "ভৌগোলিক উদ্ভাবন",
      bannerDesc3: "সরকারি সেক্টর জুড়ে সহযোগিতা এবং উদ্ভাবন কে উৎসাহিত করা",
      bannerTitle4: "ডিজিটাল বাংলাদেশ",
      bannerDesc4: "উন্নত ভৌগোলিক প্রযুক্তির মাধ্যমে সরকারি ব্যবস্থাপনা রূপান্তর করা",
      learnMore: "আরও জানুন",
      copyright: "কপিরাইট © বাংলাদেশ পরিসংখ্যান ব্যুরো। সর্বস্বত্ব সংরক্ষিত।",
      developed: " সফটওয়্যার নির্মাণ : ",
      aboutBgisp: "বিজিআইএসপি সম্পর্কে",
      aboutBgispDesc1: "বাংলাদেশ জিআইএস প্ল্যাটফর্ম (বিজিআইএসপি) হলো বাংলাদেশের জন্য একটি সমন্বিত ভৌগোলিক তথ্য অবকাঠামো প্রতিষ্ঠার কেন্দ্রীয় জাতীয় উদ্যোগ।",
      aboutBgispDesc2: "এর লক্ষ্য হলো দেশব্যাপী ম্যাপিং এবং স্থানিক তথ্য কার্যক্রমকে সুসংহত করার জন্য একটি একক, সমন্বিত জাতীয় জিআইএস প্ল্যাটফর্ম তৈরি করা।",
      aboutBgispDesc3: "প্রাথমিক লক্ষ্য হলো প্রচেষ্টার অনুলিপি দূর করতে এবং সরকারি সম্পদের অপচয় রোধ করতে সকল জিআইএস-সম্পর্কিত সরকারি দপ্তর, বিভাগ এবং সংস্থার মধ্যে সহযোগিতা বৃদ্ধি করা।",
      aboutBgispDesc4: "প্ল্যাটফর্মটি তথ্য সংরক্ষণ এবং ভাগ করে নেওয়ার জন্য মানসম্মত নির্দেশিকা তৈরি করে, প্রযুক্তিগত সহায়তা প্রদান করে এবং আন্তর্জাতিক সংস্থাগুলির সাথে যোগাযোগ সহজতর করে।",
      objective: "আমাদের উদ্দেশ্য",
      objectiveText: "একটি comprehensive জাতীয় জিআইএস প্ল্যাটফর্ম প্রতিষ্ঠা করা যা evidence-based সিদ্ধান্ত গ্রহণ, data-driven governance এবং বাংলাদেশের সকল sectors-এ spatial তথ্য ব্যবস্থাপনায় innovation-কে উৎসাহিত করে।",
      mission: "আমাদের মিশন",
      missionText: "একটি standardized জাতীয় geographic তথ্য infrastructure তৈরি, রক্ষণাবেক্ষণ এবং ব্যবহারকে উৎসাহিত করা যা তথ্য sharing, interoperability-কে সহজতর করে এবং সকল সরকারি সংস্থা ও public প্রতিষ্ঠানে sustainable উন্নয়ন লক্ষ্যকে সমর্থন করে।",
      vision: "আমাদের ভিশন",
      visionText: "একটি world-class spatial তথ্য infrastructure হওয়া যা নাগরিক, ব্যবসা ও সরকারকে timely, accurate এবং accessible geographic তথ্য দিয়ে ক্ষমতায়িত করে একটি prosperous এবং digitally transformed বাংলাদেশ গড়ে তুলতে।",
    }
  };

  const t = translations[language];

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
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleLanguage = () => {
    setLanguage(prevLang => prevLang === "EN" ? "BN" : "EN");
  };

  const slides = [
    {
      id: 1,
      image: slider_img_1,
      title: t.bannerTitle1,
      description: t.bannerDesc1
    },
    {
      id: 2,
      image: slider_img_2,
      title: t.bannerTitle2,
      description: t.bannerDesc2
    },
    {
      id: 3,
      image: slider_img_3,
      title: t.bannerTitle3,
      description: t.bannerDesc3
    },
    {
      id: 4,
      image: slider_img_4,
      title: t.bannerTitle4,
      description: t.bannerDesc4
    },
  ];

  const statistics = [
    { id: 1, value: "280", label: "Map", icon: faMap },
    { id: 2, value: "36", label: "Services", icon: faConciergeBell },
    { id: 3, value: "24", label: "Project", icon: faProjectDiagram },
    { id: 4, value: "18", label: "Insight", icon: faLightbulb },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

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
                <div id="aboutSlider" className="carousel slide mini-slider" data-bs-ride="carousel">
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
                  <button className="carousel-control-prev" type="button" data-bs-target="#aboutSlider" data-bs-slide="prev">
                    <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                    <span className="visually-hidden">Previous</span>
                  </button>
                  <button className="carousel-control-next" type="button" data-bs-target="#aboutSlider" data-bs-slide="next">
                    <span className="carousel-control-next-icon" aria-hidden="true"></span>
                    <span className="visually-hidden">Next</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Objective Section */}
        <div className="container-fluid py-5 objective-section">
          <div className="row align-items-center px-2">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <div className="objective-content-wrapper">
                <div className="objective-header">
                  <div className="icon-wrapper-large">
                    <FontAwesomeIcon icon={faBullseye} className="objective-icon-large" />
                  </div>
                  <h2 className="objective-title-large">{t.objective}</h2>
                </div>
                <p className="objective-text-large">{t.objectiveText}</p>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="statistics-grid">
                {statistics.map((stat) => (
                  <div key={stat.id} className="statistic-card">
                    <div className="statistic-icon-wrapper">
                      <FontAwesomeIcon icon={stat.icon} className="statistic-icon" />
                    </div>
                    <div className="statistic-content">
                      <h3 className="statistic-value">{stat.value}</h3>
                      <p className="statistic-label">{stat.label}</p>
                    </div>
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
                  <FontAwesomeIcon icon={faEye} className="mission-vision-icon" />
                  <h3 className="mt-3">{t.mission}</h3>
                  <div className="title-underline mx-auto"></div>
                </div>
                <p className="text-center">{t.missionText}</p>
              </div>
            </div>

            <div className="col-lg-6 vision-column">
              <div className="mission-vision-content">
                <div className="text-center mb-4">
                  <FontAwesomeIcon icon={faGlobe} className="mission-vision-icon" />
                  <h3 className="mt-3">{t.vision}</h3>
                  <div className="title-underline mx-auto"></div>
                </div>
                <p className="text-center">{t.visionText}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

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
          content: '';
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
          background: linear-gradient(to top, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.4), transparent);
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

        /* Objective Section */
        .objective-section {
          background: linear-gradient(135deg, #e6e7e7 0%, #f0f5fa 100%);
          border-radius: 15px;
          margin: 2rem 0;
        }

        .objective-content-wrapper {
          padding: 2rem;
          background: white;
          border-radius: 15px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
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

        /* Statistics Grid */
        .statistics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          padding: 1rem;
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
        }

        .statistic-icon-wrapper {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #f0f9f9, #e6f3f3);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .statistic-icon {
          font-size: 2rem;
          color: #008080;
        }

        .statistic-content {
          flex: 1;
        }

        .statistic-value {
          font-size: 2.5rem;
          font-weight: 800;
          color: #2c3e50;
          margin: 0;
          line-height: 1.2;
        }

        .statistic-label {
          font-size: 1.1rem;
          color: #6c757d;
          margin: 0;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 1px;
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
          background: linear-gradient(135deg, rgba(248, 249, 250, 0.9) 0%, rgba(207, 210, 252, 0.9) 100%);
          padding: 4rem 2rem;
          border-right: 1px solid #eaeaea;
        }

        .vision-column {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(206, 228, 250, 0.9) 100%);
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

        /* Responsive Styles */
        @media (max-width: 1200px) {
          .about-title {
            font-size: 1.8rem;
          }

          .about-text {
            font-size: 0.95rem;
          }
        }

        @media (max-width: 992px) {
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
        }

        @media (max-width: 768px) {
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

          .mission-column, .vision-column {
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
        }
      `}</style>
    </div>
  );
};

export default HomePage;
import cegisLogo from "../assets/images/cegis_logo.png";

const Footer = ({ language, translations }) => {
  const t = translations[language];

  return (
    <>
      <footer className="footer mt-auto py-3">
        <div className="container-fluid">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start ps-4">
              <span className="text-muted copyright-text">{t.copyright}</span>
            </div>
            <div className="col-md-6 text-center text-md-end pe-4 developed-by">
              <span className="text-muted">{t.developed}</span>{" "}
              <img
                src={cegisLogo}
                alt="Logo"
                height={"15"}
                className="d-inline-block align-text-top me-2"
                style={{ marginTop: "5px" }}
              />
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        /* Default styles for screens above 1200px */
        .copyright-text {
          font-size: inherit;
        }

        .developed-by {
          display: block;
        }

        /* For screens between 769px and 1200px */
        @media (min-width: 769px) and (max-width: 1200px) {
          .copyright-text {
            font-size: inherit;
            text-align: left;
            white-space: normal;
          }

          .developed-by {
            display: block;
          }

          .row {
            justify-content: space-between;
          }
        }

        /* For screens between 481px and 768px */
        @media (min-width: 481px) and (max-width: 768px) {
          .copyright-text {
            display: block;
            text-align: center;
            font-size: 0.9rem;
            white-space: nowrap;
            width: 100%;
          }

          .developed-by {
            display: none !important;
          }

          .row {
            justify-content: center;
          }
        }

        /* For screens up to 480px */
        @media (max-width: 480px) {
          .copyright-text {
            display: block;
            text-align: center;
            font-size: 0.75rem;
            width: 100%;
            white-space: normal;
          }

          .developed-by {
            display: none !important;
          }

          .row {
            justify-content: center;
          }
        }

        /* Landscape orientation for mobile devices (max-width: 768px) */
        @media (max-width: 768px) and (orientation: landscape) {
          .copyright-text {
            font-size: 0.85rem;
            white-space: nowrap;
          }
        }

        /* Portrait orientation for mobile devices (max-width: 768px) */
        @media (max-width: 768px) and (orientation: portrait) {
          .copyright-text {
            font-size: 0.8rem;
            padding: 0 10px;
          }
        }

        /* Landscape orientation for very small devices (max-width: 480px) */
        @media (max-width: 480px) and (orientation: landscape) {
          .copyright-text {
            font-size: 0.7rem;
            white-space: nowrap;
          }
        }

        /* Portrait orientation for very small devices (max-width: 480px) */
        @media (max-width: 480px) and (orientation: portrait) {
          .copyright-text {
            font-size: 0.7rem;
            line-height: 1.4;
          }
        }

        /* High-resolution screens (retina) */
        @media (min-width: 1201px) and (min-resolution: 192dpi) {
          .copyright-text {
            font-size: 1rem;
          }
        }
      `}</style>
    </>
  );
};

export default Footer;

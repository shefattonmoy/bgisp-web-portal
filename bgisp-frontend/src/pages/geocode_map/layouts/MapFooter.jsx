import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExternalLinkAlt } from "@fortawesome/free-solid-svg-icons";

const MapFooter = () => {
  return (
    <footer
      className="main-footer text-sm font-weight-bold"
      style={{
        color: "#000",
        background:
          "linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 25%, #e6ebff 50%, #f0f4ff 75%, #f8f9ff 100%)",
        padding: "0.8rem 0.6rem",
        position: "fixed",
        bottom: 0,
        left: "17rem",
        right: 0,
        zIndex: 999,
        boxShadow:
          "0 -14px 28px rgba(0, 0, 0, 0.25), 0 -10px 10px rgba(0, 0, 0, 0.22)",
      }}
    >
      <div className="container-fluid">
        <div className="row">
          <div className="col-12 col-md-6" style={{ textAlign: "left" }}>
            <span>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://nsds.bbs.gov.bd/en"
                className="no-underline"
                style={{ color: "#000" }}
              >
                Copyright © Bangladesh Bureau of Statistics.{" "}
              </a>
              <span className="d-none d-sm-inline-block">
                All Rights Reserved.{""}
              </span>
            </span>
          </div>

          <div className="col-12 col-md-6" style={{ textAlign: "right" }}>
            <span>
              Developed by{" "}
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.cegisbd.com/"
                className="no-underline"
                style={{ color: "#000" }}
              >
                CEGIS <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default MapFooter;

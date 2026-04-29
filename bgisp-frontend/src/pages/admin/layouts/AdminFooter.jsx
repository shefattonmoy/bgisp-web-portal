import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt } from '@fortawesome/free-solid-svg-icons';

const AdminFooter = () => {
  return (
    <footer 
      className="main-footer text-sm font-weight-bold" 
      style={{ 
        color: '#ffffff',
        background: '#008080',
        padding: '0.8rem 1rem',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 999,
        boxShadow: '0 -14px 28px rgba(0, 0, 0, 0.25), 0 -10px 10px rgba(0, 0, 0, 0.22)'
      }}
    >
      <div className="container-fluid">
        <div className="row">
          {/* Mobile view - stacked */}
          <div className="col-12 d-md-none" style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '0.3rem', fontSize: '0.8rem' }}>
              <a 
                target="_blank" 
                rel="noopener noreferrer" 
                href="https://www.adb.org/" 
                className='no-underline' 
                style={{ color: '#ffffff' }}
              >
                Copyright © Bangladesh Bureau of Statistics. <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
              </a>
            </div>
            <div style={{ fontSize: '0.8rem' }}>
              Developed by {' '}
              <a 
                target="_blank" 
                rel="noopener noreferrer" 
                href="https://www.cegisbd.com/" 
                className='no-underline'
                style={{ color: '#ffffff' }}
              >
                CEGIS <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
              </a>
            </div>
          </div>
          
          {/* Desktop view - side by side */}
          <div className="col-md-6 d-none d-md-block" style={{ textAlign: 'left', paddingLeft: '17rem' }}>
            <a 
              target="_blank" 
              rel="noopener noreferrer" 
              href="https://www.adb.org/" 
              className='no-underline' 
              style={{ color: '#ffffff' }}
            >
             Copyright © Bangladesh Bureau of Statistics. {' '}
            </a>
            <span className="d-none d-sm-inline-block">
              All Rights Reserved.{''}
            </span>
          </div>
          
          <div className="col-md-6 d-none d-md-block" style={{ textAlign: 'right' }}>
            Developed by {' '}
            <a 
              target="_blank" 
              rel="noopener noreferrer" 
              href="https://www.cegisbd.com/" 
              className='no-underline'
              style={{ color: '#ffffff' }}
            >
              CEGIS <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;
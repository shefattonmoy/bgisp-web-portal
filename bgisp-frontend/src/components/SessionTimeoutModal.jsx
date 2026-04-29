// components/SessionTimeoutModal.jsx
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease-out;

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s ease-out;

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const ModalHeader = styled.div`
  text-align: center;
  margin-bottom: 1.5rem;
`;

const IconContainer = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #f59e0b;
`;

const ModalTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const ModalBody = styled.p`
  color: #6b7280;
  text-align: center;
  margin-bottom: 1.5rem;
  line-height: 1.5;
`;

const TimerDisplay = styled.div`
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
  color: #dc2626;
  margin: 1rem 0;
  font-family: 'Courier New', monospace;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
`;

const Button = styled.button`
  flex: 1;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
`;

const ContinueButton = styled(Button)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
`;

const LogoutButton = styled(Button)`
  background-color: #f3f4f6;
  color: #6b7280;

  &:hover {
    background-color: #e5e7eb;
    color: #4b5563;
  }
`;

export default function SessionTimeoutModal({ 
  timeLeft, 
  onContinue, 
  onLogout,
  formatTime 
}) {
  return (
    <ModalOverlay>
      <ModalContent>
        <ModalHeader>
          <IconContainer>
            <FontAwesomeIcon icon={faExclamationTriangle} />
          </IconContainer>
          <ModalTitle>Session Timeout Warning</ModalTitle>
        </ModalHeader>
        
        <ModalBody>
          Your session will expire due to inactivity in:
        </ModalBody>
        
        <TimerDisplay>
          {formatTime(timeLeft)}
        </TimerDisplay>
        
        <ModalBody>
          Do you want to continue your session?
        </ModalBody>
        
        <ButtonGroup>
          <ContinueButton onClick={onContinue}>
            Continue Session
          </ContinueButton>
          <LogoutButton onClick={onLogout}>
            Logout Now
          </LogoutButton>
        </ButtonGroup>
      </ModalContent>
    </ModalOverlay>
  );
}
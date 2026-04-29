// src/pages/UnauthorizedPage.jsx
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faHome } from '@fortawesome/free-solid-svg-icons';

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const Card = styled.div`
  max-width: 500px;
  padding: 3rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const IconWrapper = styled.div`
  font-size: 4rem;
  color: #e53e3e;
  margin-bottom: 1.5rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  color: #2d3748;
  margin-bottom: 1rem;
`;

const Message = styled.p`
  color: #718096;
  margin-bottom: 2rem;
  line-height: 1.6;
`;

const Button = styled(Link)`
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
`;

export default function UnauthorizedPage() {
  return (
    <Container>
      <Card>
        <IconWrapper>
          <FontAwesomeIcon icon={faLock} />
        </IconWrapper>
        <Title>Access Denied</Title>
        <Message>
          You don't have permission to access this page. 
          Please contact your administrator if you believe this is a mistake.
        </Message>
        <Button to="/">
          <FontAwesomeIcon icon={faHome} style={{ marginRight: '8px' }} />
          Return to Home
        </Button>
      </Card>
    </Container>
  );
}
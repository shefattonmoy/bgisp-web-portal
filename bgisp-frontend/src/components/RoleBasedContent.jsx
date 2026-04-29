// src/components/RoleBasedContent.jsx
import { useAuth } from '../context/AuthContext';

// Show content only to users with specific roles
export const ShowToRoles = ({ children, roles }) => {
  const { hasRole } = useAuth();
  
  if (!hasRole(roles)) {
    return null;
  }
  
  return children;
};

// Show content to admin only
export const AdminOnly = ({ children }) => {
  const { isAdmin } = useAuth();
  return isAdmin ? children : null;
};

// Show content to moderators (admin or mod)
export const ModOnly = ({ children }) => {
  const { isMod } = useAuth();
  return isMod ? children : null;
};

// Show content to focal points (admin, mod, or fp)
export const FocalPointOnly = ({ children }) => {
  const { isFocalPoint } = useAuth();
  return isFocalPoint ? children : null;
};

// Show content to authenticated users only
export const AuthOnly = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : null;
};

// Show content to public/guest users only
export const PublicOnly = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? children : null;
};

// Usage example in any component:
/*
import { AdminOnly, ModOnly, FocalPointOnly } from '../components/RoleBasedContent';

function MyComponent() {
  return (
    <div>
      <AdminOnly>
        <button>Delete User</button>
      </AdminOnly>
      
      <ModOnly>
        <button>Edit Content</button>
      </ModOnly>
      
      <FocalPointOnly>
        <button>View Reports</button>
      </FocalPointOnly>
    </div>
  );
}
*/
import { useAuth } from '../contexts/AuthContext';

const RoleGuard = ({ roles = [], children, fallback = null }) => {
  const { hasRole } = useAuth();

  if (hasRole(roles)) {
    return children;
  }

  return fallback;
};

export default RoleGuard;

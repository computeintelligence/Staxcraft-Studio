import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { canUseBuilders } from '@/lib/access';

/** The AI and web builders are owner-only; anyone else lands back on the dashboard. */
export default function RequireBuilderAccess({ children }) {
  const { user } = useAuth();
  if (!canUseBuilders(user)) return <Navigate to="/" replace />;
  return children;
}

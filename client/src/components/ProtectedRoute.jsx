import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protects routes that require authentication.
 *
 * If authentication status is still being determined, a loading screen is shown.
 * If the user is not authenticated, they are redirected to the login page.
 * Otherwise, the requested protected component is rendered.
 */
function ProtectedRoute({ children }) {
  // Read the current authentication state from the AuthContext.
  const { isAuthenticated, loading } = useAuth();

  // Wait until the authentication check completes.
  // This prevents redirecting users before their session is restored.
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  // Redirect unauthenticated users instead of rendering protected content.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Authentication succeeded, so render the protected page.
  return children;
}

export default ProtectedRoute;
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/" />; // Kicks them back to the login/register page
  }

  return children;
}

export default ProtectedRoute;
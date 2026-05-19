import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./Context/AuthContext";

const ProtectedRoute = () => {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return <p className="text-center mt-10">Checking authentication...</p>;
  }

  return user ? <Outlet/> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Bloque l'accès aux pages si l'utilisateur n'est pas connecté.
// Avec la prop "roles", limite aussi l'accès à certains rôles (ex. ["admin"]).
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="center">Chargement...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;

  return <Outlet />;
}
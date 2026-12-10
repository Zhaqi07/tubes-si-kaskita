import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRole }) {
  const userStr = localStorage.getItem("kaskita_user");
  if (!userStr) {
    return <Navigate to="/login" replace />;
  }

  const user = JSON.parse(userStr);
  if (allowedRole && user.peran_id !== allowedRole) {
    return (
      <Navigate
        to={user.peran_id === 1 ? "/admin/dashboard" : "/user/dashboard"}
        replace
      />
    );
  }
  return children;
}

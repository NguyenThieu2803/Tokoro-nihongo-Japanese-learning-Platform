import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Role } from "../constants/roles";

interface ProtectedRouteProps {
  role?: Role[]; 
  children: ReactNode;
}

interface ProtectedRouteProps {
  roles?: Role[];
  children: ReactNode;
}

const ProtectedRoute = ({ roles, children }: ProtectedRouteProps) => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const isLoggedIn = !!userInfo?.userId;
  const userRoles = userInfo?.roles?.map((role: { name: string }) => role.name) || [];

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Kiểm tra nếu role của người dùng có trong danh sách roles cho phép
  if (roles && !roles.some((role) => userRoles.includes(role))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

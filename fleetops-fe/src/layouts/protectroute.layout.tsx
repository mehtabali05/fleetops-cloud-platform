import { Navigate, Outlet } from "react-router-dom";
import { authClient } from "@/providers/user.provider";

interface ProtectedRouteProps {
  children?: React.ReactNode;
  allowedRoles?: ("admin" | "manager" | "technician" | "user")[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { data, isPending } = authClient.useSession();

  if (isPending) return null;

  // 1. Check if logged in
  if (!data?.session?.token) {
    return <Navigate to="/signin" replace />;
  }

  const userRole = data.user.role as "admin" | "manager" | "technician" | "user";

  // 2. Check if the role is authorized for this route
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect to their specific dashboard if they try to access a forbidden page
    const dashboardMap = {
      admin: "/",
      manager: "/branch/dashboard",
      technician: "/technician/dashboard",
      user: "/user/dashboard",
    };
    return <Navigate to={dashboardMap[userRole]} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
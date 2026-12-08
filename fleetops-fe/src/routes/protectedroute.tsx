// import { Navigate, Outlet } from "react-router-dom";
// import { useSession } from "@/hooks/usesession";

// interface ProtectedRouteProps {
//   allowedRoles?: string[];
//   children?: React.ReactNode;
// }

// export const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
//   const { data: session, isPending } = useSession();

//   if (isPending) return <div>Loading...</div>;

//   if (!session) {
//     return <Navigate to="/signin" replace />;
//   }

//   const userRole = session.user?.role || "";

//   if(allowedRoles && !allowedRoles.includes(userRole)){
//     return <Navigate to="/signin" replace />;
//   }

//   return children ? <>{children}</> : <Outlet />;
// };

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "@/hooks/usesession";

interface ProtectedRouteProps {
  allowedRoles?: string[];
  children?: React.ReactNode;
}

export const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
  const { data: session, isPending } = useSession();
  const location = useLocation();

  // session load hone tak kuch bhi redirect mat karo
  if (isPending) {
    return <div>Loading...</div>;
  }

  // no user -> signin
  if (!session?.user) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  const userRole = session.user.role || "";

  // role mismatch
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/signin" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
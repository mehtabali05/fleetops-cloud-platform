export const getDashboardRouteByRole = (role?: string | null) => {
  // Map "user" to "customer" if necessary (consistency with better-auth defaults)
  const normalizedRole = role === "user" ? "customer" : role;

  switch (normalizedRole) {
    case "admin":
      return "/";
    case "manager":
      return "/branch/dashboard";
    case "technician":
      return "/technician/dashboard";
    case "customer":
      return "/user/dashboard";
    default:
      return "/signin";
  }
};

export const getRentalRouteByRole = (role?: string) => {
  switch (role) {
    case "admin":
      return "/rental-management";
    case "manager":
      return "/branch/rental-management";
    default:
      return "/rental-management";
  }
}; 

export const getServiceRouteByRole = (role?: string) => {
  switch (role) {
    case "admin":
      return "/services-management";
    case "manager":
      return "/branch/services-management";
    default:
      return "/services-management";
  }
};

export const getRvSaleRouteByRole = (role?: string) => {
  switch (role) {
    case "admin":
      return "/sales-management";
    case "manager":
      return "/branch/sales-management";
    default:
      return "/sales-management";
  }
};

export const getPartsInventoryRouteByRole = (role?: string) => {
  switch (role) {
    case "admin":
      return "/parts-inventory";
    case "manager":
      return "/branch/parts-inventory";
    default:
      return "/parts-inventory";
  }
};
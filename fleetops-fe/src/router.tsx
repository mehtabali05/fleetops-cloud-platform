import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./routes/protectedroute";
import Layout from "./layouts/sidebar.layout";
import Dashboard from "./pages/dashboard.page";
import NotFoundPage from "./pages/notfound.page";
import { SignInPage } from "./pages/signin.page";
import { SignUpPage } from "./pages/signup.page";
import { BranchManagementPage } from "./pages/branchmanagement.page";
import { CreateBranchPage } from "./pages/createbranch.page";
import { ServicesManagementPage } from "./pages/servicesmanagement.page";
import { SalesManagementPage } from "./pages/salesmanagement.page";
import { PartsInventoryPage } from "./pages/partsinventorymanagement.page";
import { ReportAnalyticsPage } from "./pages/reportanalytics.page";
import { UserManagementPage } from "./pages/usermanagement.page";
import { RolesPermissionsPage } from "./pages/rolespermission.page";
import { SettingsPage } from "./pages/settings.page";
import BranchDashboard from "./pages/branchdashboard.page";
import { TechnicianManagementPage } from "./pages/technicians.page";
import { CustomerManagementPage } from "./pages/customers.page";
import { BranchReportsPage } from "./pages/branchreports.page";
import { BranchSettingsPage } from "./pages/branchsettings.page";
import TechnicianDashboard from "./pages/techniciandashboard.page";
import { SpecificJobPage } from "./pages/specificjob.page";
import { JobHistoryPage } from "./pages/jobshistory.page";
import { PartsRequestPage } from "./pages/parts.page";
import { ClockInOutPage } from "./pages/clockinout.page";
import { TechnicianSettingsPage } from "./pages/techniciansettings.page";
import { CustomerDashboardPage } from "./pages/customerdashboard.page";
import RentalHistoryPage from "./pages/rentalhistory.page";
import { ServiceTrackingPage } from "./pages/servicestracking.page";
// import { PaymentInvoicePage } from "./pages/paymentinvoice.page";
import PartsCatelogsPage from "./pages/partscatelog.page";
import CustomerNotificationsPage from "./pages/customernotification.page";
import { 
  AdminNotificationsPage, 
  ManagerNotificationsPage, 
  TechnicianNotificationsPage 
} from "./pages/role-notifications.page";
import CustomerSettingsPage from "./pages/customersettings.page";
import CheckoutInspectionPage from "./pages/checkoutininspection.page";
import { RentalManagementPage } from "./pages/rentalmanagement.page";
import { AddNewBranch } from "./components/branch/createbranch/branchform";
import { VerifyOtpPage } from "./pages/verify-otp.page";
import { ForgotPasswordPage } from "./pages/forgot-password.page";
import { ResetPasswordPage } from "./pages/reset-password.page";

// Deployment purpose. This is code smell

export const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected Routes with Sidebar Layout */}
        <Route
          element={
            <ProtectedRoute>
              <Layout>
                <Outlet />
              </Layout>
            </ProtectedRoute>
          }
        >

          {/* --- SUPER ADMIN ONLY --- */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/branch-management" element={<BranchManagementPage />} />
            <Route path="/create-branch" element={<CreateBranchPage />} />
            <Route path="/branches/edit/:id" element={<AddNewBranch mode="edit" />} />
            <Route path="/rental-management" element={<RentalManagementPage />} />
            <Route path="/services-management" element={<ServicesManagementPage />} />
            <Route path="/sales-management" element={<SalesManagementPage />} />
            <Route path="/parts-inventory" element={<PartsInventoryPage />} />
            <Route path="/report-analytics" element={<ReportAnalyticsPage />} />
            <Route path="/user-management" element={<UserManagementPage />} />
            <Route path="/roles-permissions" element={<RolesPermissionsPage />} />
            <Route path="/notifications" element={<AdminNotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>


          {/* --- BRANCH MANAGER / ADMIN --- */}
          <Route element={<ProtectedRoute allowedRoles={['manager']} />}>
            <Route path="/branch/dashboard" element={<BranchDashboard />} />
            <Route path="/branch/rental-management" element={<RentalManagementPage />} />
            <Route path="/branch/services-management" element={<ServicesManagementPage />} />
            <Route path="/branch/sales-management" element={<SalesManagementPage />} />
            <Route path="/branch/parts-inventory" element={<PartsInventoryPage />} />
            <Route path="/branch/technicians" element={<TechnicianManagementPage />} />
            <Route path="/branch/customers" element={<CustomerManagementPage />} />
            <Route path="/branch/reports" element={<BranchReportsPage />} />
            <Route path="/branch/notifications" element={<ManagerNotificationsPage />} />
            <Route path="/branch/settings" element={<BranchSettingsPage />} />
          </Route>


          {/* --- TECHNICIAN ROUTES --- */}
          <Route element={<ProtectedRoute allowedRoles={['technician']} />}>
            <Route path="/technician/dashboard" element={<TechnicianDashboard />} />
            <Route path="/technician/job/:jobId" element={<SpecificJobPage />} />
            <Route path="/technician/jobs" element={<JobHistoryPage />} />
            <Route path="/technician/parts" element={<PartsRequestPage />} />
            <Route path="/technician/clockinout" element={<ClockInOutPage />} />
            <Route path="/technician/notifications" element={<TechnicianNotificationsPage />} />
            <Route path="/technician/settings" element={<TechnicianSettingsPage />} />
          </Route>

          {/* --- CUSTOMER ROUTES --- */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
            <Route path="/user/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/user/rental-history" element={<RentalHistoryPage />} />
            <Route path="/user/services" element={<ServiceTrackingPage />} />
            {/* <Route path="/user/payment-invoice" element={<PaymentInvoicePage />} /> */}
            <Route path="/user/parts-catelog" element={<PartsCatelogsPage />} />
            <Route path="/user/notifications" element={<CustomerNotificationsPage />} />
            <Route path="/user/settings" element={<CustomerSettingsPage />} />
          </Route>

          {/* SHARED PROTECTED ROUTES */}
          <Route path="/checkin-inspection" element={<CheckoutInspectionPage />} />
        </Route>

        {/* 404 & FALLBACK */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

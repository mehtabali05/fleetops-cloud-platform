# Project Folder Structure

> Generated from the workspace root. Excludes VCS metadata, dependencies, build/output directories, logs, TypeScript build caches, and the lockfile.

```text
fleetops-cloud-platform/
|-- fleetops-be/
|   |-- drizzle/
|   |   |-- meta/
|   |   |   |-- _journal.json
|   |   |   |-- 0000_snapshot.json
|   |   |   |-- 0001_snapshot.json
|   |   |   |-- 0002_snapshot.json
|   |   |   |-- 0003_snapshot.json
|   |   |   `-- 0004_snapshot.json
|   |   |-- 0000_icy_silver_fox.sql
|   |   |-- 0001_stale_cammi.sql
|   |   |-- 0002_neat_imperial_guard.sql
|   |   `-- 0003_tiny_lifeguard.sql
|   |-- public/
|   |   |-- api.html
|   |   |-- index.html
|   |   |-- logo.png
|   |   `-- monkey.jpg
|   |-- src/
|   |   |-- analytics/
|   |   |   |-- analytics.controller.ts
|   |   |   |-- analytics.module.ts
|   |   |   `-- analytics.service.ts
|   |   |-- auth/
|   |   |   |-- auth.controller.ts
|   |   |   `-- auth.module.ts
|   |   |-- branch/
|   |   |   |-- dto/
|   |   |   |   |-- create-branch.dto.ts
|   |   |   |   `-- update-branch.dto.ts
|   |   |   |-- branch.controller.spec.ts
|   |   |   |-- branch.controller.ts
|   |   |   |-- branch.module.ts
|   |   |   |-- branch.service.spec.ts
|   |   |   `-- branch.service.ts
|   |   |-- branchsettings/
|   |   |   |-- dto/
|   |   |   |   `-- update-my-settings.dto.ts
|   |   |   |-- branchsettings.controller.spec.ts
|   |   |   |-- branchsettings.controller.ts
|   |   |   |-- branchsettings.module.ts
|   |   |   |-- branchsettings.service.spec.ts
|   |   |   `-- branchsettings.service.ts
|   |   |-- common/
|   |   |   |-- decorators/
|   |   |   |   `-- roles.decorator.ts
|   |   |   |-- filters/
|   |   |   |   `-- global-exception.filter.ts
|   |   |   `-- guards/
|   |   |       `-- roles.guard.ts
|   |   |-- company-settings/
|   |   |   |-- dto/
|   |   |   |   `-- update-company-settings.dto.ts
|   |   |   |-- company-settings.controller.ts
|   |   |   |-- company-settings.module.ts
|   |   |   `-- company-settings.service.ts
|   |   |-- configs/
|   |   |   |-- brevo.config.ts
|   |   |   |-- cloudinary.config.ts
|   |   |   |-- connection.config.ts
|   |   |   |-- prepareproductionstance.config.ts
|   |   |   |-- stripe.config.ts
|   |   |   `-- upstash.config.ts
|   |   |-- controllers/
|   |   |   `-- user-profile.controller.ts
|   |   |-- customers/
|   |   |   |-- dto/
|   |   |   |   |-- create-customer.dto.ts
|   |   |   |   `-- update-customer.dto.ts
|   |   |   |-- customers.controller.spec.ts
|   |   |   |-- customers.controller.ts
|   |   |   |-- customers.module.ts
|   |   |   |-- customers.service.spec.ts
|   |   |   `-- customers.service.ts
|   |   |-- decorators/
|   |   |   `-- current-user.decorator.ts
|   |   |-- dto/
|   |   |   `-- user-profile.dto.ts
|   |   |-- events/
|   |   |   `-- example.event.ts
|   |   |-- guards/
|   |   |   |-- auth.guard.ts
|   |   |   `-- rolesandpermissions.guard.ts
|   |   |-- invoices/
|   |   |   |-- dto/
|   |   |   |   |-- invoice-response.dto.ts
|   |   |   |   `-- invoice-update-payment-status.dto
|   |   |   |-- invoices.controller.spec.ts
|   |   |   |-- invoices.controller.ts
|   |   |   |-- invoices.module.ts
|   |   |   |-- invoices.service.spec.ts
|   |   |   `-- invoices.service.ts
|   |   |-- lib/
|   |   |   |-- auth.ts
|   |   |   `-- permission.ts
|   |   |-- notifications/
|   |   |   |-- notifications.controller.ts
|   |   |   |-- notifications.gateway.ts
|   |   |   |-- notifications.module.ts
|   |   |   |-- notifications.service.ts
|   |   |   `-- tasks.service.ts
|   |   |-- observability/
|   |   |   |-- metrics.interceptor.ts
|   |   |   |-- observability.controller.ts
|   |   |   |-- observability.module.ts
|   |   |   `-- observability.service.ts
|   |   |-- partrequests/
|   |   |   |-- dto/
|   |   |   |   |-- create-part-request.dto.ts
|   |   |   |   |-- create-replacement-request.dto.ts
|   |   |   |   |-- review-part-request.dto.ts
|   |   |   |   `-- update-part-request.dto.ts
|   |   |   |-- partrequests.controller.spec.ts
|   |   |   |-- partrequests.controller.ts
|   |   |   |-- partrequests.module.ts
|   |   |   |-- partrequests.service.spec.ts
|   |   |   `-- partrequests.service.ts
|   |   |-- partsinventory/
|   |   |   |-- dto/
|   |   |   |   |-- create-partsinventory.dto.ts
|   |   |   |   `-- update-partsinventory.dto.ts
|   |   |   |-- partsinventory.controller.spec.ts
|   |   |   |-- partsinventory.controller.ts
|   |   |   |-- partsinventory.module.ts
|   |   |   |-- partsinventory.service.spec.ts
|   |   |   `-- partsinventory.service.ts
|   |   |-- rentals/
|   |   |   |-- dto/
|   |   |   |   |-- create-rental.dto.ts
|   |   |   |   `-- update-rental.dto.ts
|   |   |   |-- rentals.controller.spec.ts
|   |   |   |-- rentals.controller.ts
|   |   |   |-- rentals.module.ts
|   |   |   |-- rentals.service.spec.ts
|   |   |   `-- rentals.service.ts
|   |   |-- rvlisting/
|   |   |   |-- dto/
|   |   |   |   |-- create-rvlisting.dto.ts
|   |   |   |   `-- update-rvlisting.dto.ts
|   |   |   |-- rvlisting.controller.spec.ts
|   |   |   |-- rvlisting.controller.ts
|   |   |   |-- rvlisting.module.ts
|   |   |   |-- rvlisting.service.spec.ts
|   |   |   `-- rvlisting.service.ts
|   |   |-- schemas/
|   |   |   `-- schema.ts
|   |   |-- security/
|   |   |   |-- cleanup.service.ts
|   |   |   |-- security.controller.ts
|   |   |   |-- security.module.ts
|   |   |   |-- security-policy.service.ts
|   |   |   `-- system-logs.service.ts
|   |   |-- services/
|   |   |   |-- dto/
|   |   |   |   |-- create-service.dto.ts
|   |   |   |   |-- update-service.dto.ts
|   |   |   |   `-- update-service-status.dto.ts
|   |   |   |-- services.controller.spec.ts
|   |   |   |-- services.controller.ts
|   |   |   |-- services.module.ts
|   |   |   |-- services.service.spec.ts
|   |   |   |-- services.service.ts
|   |   |   `-- user.service.ts
|   |   |-- technicians/
|   |   |   |-- dto/
|   |   |   |   |-- create-technician.dto.ts
|   |   |   |   `-- update-technician.dto.ts
|   |   |   |-- technicians.controller.spec.ts
|   |   |   |-- technicians.controller.ts
|   |   |   |-- technicians.module.ts
|   |   |   |-- technicians.service.spec.ts
|   |   |   `-- technicians.service.ts
|   |   |-- time-tracking/
|   |   |   |-- dto/
|   |   |   |   |-- clock-in.dto.ts
|   |   |   |   |-- clock-out.dto.ts
|   |   |   |   `-- start-break.dto.ts
|   |   |   |-- time-tracking.controller.spec.ts
|   |   |   |-- time-tracking.controller.ts
|   |   |   |-- time-tracking.module.ts
|   |   |   |-- time-tracking.service.spec.ts
|   |   |   `-- time-tracking.service.ts
|   |   |-- types/
|   |   |   `-- socket.d.ts
|   |   |-- upload/
|   |   |   |-- cloudinary.provider.ts
|   |   |   |-- cloudinary-response.ts
|   |   |   |-- upload.controller.ts
|   |   |   |-- upload.module.ts
|   |   |   `-- upload.service.ts
|   |   |-- users/
|   |   |   |-- dto/
|   |   |   |   |-- create-user.dto.ts
|   |   |   |   `-- update-user.dto.ts
|   |   |   |-- users.controller.spec.ts
|   |   |   |-- users.controller.ts
|   |   |   |-- users.module.ts
|   |   |   |-- users.service.spec.ts
|   |   |   `-- users.service.ts
|   |   |-- utils/
|   |   |   |-- admin.ts
|   |   |   |-- auth.ts
|   |   |   |-- brevo.ts
|   |   |   |-- cloudinary.ts
|   |   |   |-- common.ts
|   |   |   |-- env.ts
|   |   |   |-- formdata.ts
|   |   |   |-- invoice-number.util.ts
|   |   |   |-- logger.ts
|   |   |   |-- preparemigration.ts
|   |   |   |-- registerEvents.ts
|   |   |   `-- stripe.ts
|   |   |-- app.controller.ts
|   |   |-- app.module.ts
|   |   `-- main.ts
|   |-- .dockerignore
|   |-- .env
|   |-- .env.exmaple
|   |-- .gitignore
|   |-- API_example.md
|   |-- check-data.ts
|   |-- Dockerfile
|   |-- drizzle.config.ts
|   |-- dump-settings.ts
|   |-- ecosystem.config.js
|   |-- fix_db.ts
|   |-- fix_notifications_db.ts
|   |-- force-2fa.ts
|   |-- package.json
|   |-- README.md
|   |-- test-schema.ts
|   `-- tsconfig.json
|-- fleetops-fe/
|   |-- public/
|   |   |-- fonts/
|   |   |   |-- Outfit-Black.ttf
|   |   |   |-- Outfit-Bold.ttf
|   |   |   |-- Outfit-ExtraBold.ttf
|   |   |   |-- Outfit-ExtraLight.ttf
|   |   |   |-- Outfit-Light.ttf
|   |   |   |-- Outfit-Medium.ttf
|   |   |   |-- Outfit-Regular.ttf
|   |   |   |-- Outfit-SemiBold.ttf
|   |   |   `-- Outfit-Thin.ttf
|   |   |-- icon/
|   |   |   |-- serviceIcon.png
|   |   |   |-- services.svg
|   |   |   `-- truckIcon.png
|   |   |-- images/
|   |   |   |-- auth-screen.png
|   |   |   |-- logo.png
|   |   |   `-- statistics_bg.png
|   |   `-- vite.svg
|   |-- src/
|   |   |-- assets/
|   |   |   `-- react.svg
|   |   |-- components/
|   |   |   |-- auth/
|   |   |   |   `-- PermissionWrapper.tsx
|   |   |   |-- branch/
|   |   |   |   |-- createbranch/
|   |   |   |   |   |-- branchcapablities.tsx
|   |   |   |   |   |-- branchform.tsx
|   |   |   |   |   `-- compabilitywarning.tsx
|   |   |   |   `-- fetchbranch/
|   |   |   |       |-- managementtable.tsx
|   |   |   |       |-- overview.tsx
|   |   |   |       `-- universaloverview.tsx
|   |   |   |-- clockinout/
|   |   |   |   |-- checkininspection.tsx
|   |   |   |   |-- checklist.tsx
|   |   |   |   |-- clockinouthistory.tsx
|   |   |   |   |-- clockinoverview.tsx
|   |   |   |   |-- contractevidence.tsx
|   |   |   |   |-- templateeditor.tsx
|   |   |   |   `-- timedetails.tsx
|   |   |   |-- common/
|   |   |   |   |-- table.provider.tsx
|   |   |   |   |-- tablecomponent.tsx
|   |   |   |   `-- tableheader.tsx
|   |   |   |-- customers/
|   |   |   |   |-- customeroverview.tsx
|   |   |   |   |-- customerstable.tsx
|   |   |   |   |-- recenthistorytable.tsx
|   |   |   |   `-- recentrentalhistory.tsx
|   |   |   |-- dashboard/
|   |   |   |   |-- quickactions.tsx
|   |   |   |   |-- recentalerts.tsx
|   |   |   |   |-- recentrentals.tsx
|   |   |   |   |-- statistics.tsx
|   |   |   |   |-- topperformaning.tsx
|   |   |   |   `-- trendschart.tsx
|   |   |   |-- modals/
|   |   |   |   |-- branchdetails.modal.tsx
|   |   |   |   |-- createcustomers.modal.tsx
|   |   |   |   |-- createlisting.modal.tsx
|   |   |   |   |-- createparts.modal.tsx
|   |   |   |   |-- createrentals.modal.tsx
|   |   |   |   |-- createservice.modal.tsx
|   |   |   |   |-- createtechnicians.modal.tsx
|   |   |   |   |-- createusers.modal.tsx
|   |   |   |   |-- editservice.modal.tsx
|   |   |   |   |-- partscatelogdetails.modal.tsx
|   |   |   |   `-- partsdetails.modal.tsx
|   |   |   |-- notifications/
|   |   |   |   |-- notification-card.component.tsx
|   |   |   |   `-- notification-page-base.component.tsx
|   |   |   |-- partsinventory/
|   |   |   |   |-- fetchpartsinventory/
|   |   |   |   |   `-- partsinventorytable.tsx
|   |   |   |   |-- parts-request-manager-table.tsx
|   |   |   |   `-- review-part-request-modal.tsx
|   |   |   |-- payments/
|   |   |   |   |-- paymentoverview.tsx
|   |   |   |   `-- paymentstable.tsx
|   |   |   |-- rentals/
|   |   |   |   `-- fetchrentals/
|   |   |   |       |-- customer-rental-view-modal.tsx
|   |   |   |       `-- rentalstable.tsx
|   |   |   |-- reportanalysis/
|   |   |   |   `-- reportanalysis/
|   |   |   |       |-- reportstable.tsx
|   |   |   |       |-- revenuebreakdown.tsx
|   |   |   |       `-- revenuechart.tsx
|   |   |   |-- rolespermission/
|   |   |   |   `-- rolespermissioncontent.tsx
|   |   |   |-- sales/
|   |   |   |   `-- fetchsales/
|   |   |   |       `-- salestable.tsx
|   |   |   |-- services/
|   |   |   |   `-- fetchservices/
|   |   |   |       `-- servicestable.tsx
|   |   |   |-- technicians/
|   |   |   |   |-- jobs/
|   |   |   |   |   |-- checklist.tsx
|   |   |   |   |   |-- detailsheader.tsx
|   |   |   |   |   |-- historytable.tsx
|   |   |   |   |   `-- joboverview.tsx
|   |   |   |   |-- parts/
|   |   |   |   |   |-- part-request-modal.tsx
|   |   |   |   |   |-- partstable.tsx
|   |   |   |   |   `-- review-part-request-modal.tsx
|   |   |   |   |-- fetchjobstable.tsx
|   |   |   |   |-- fetchtechnicians.tsx
|   |   |   |   `-- technicianstable.tsx
|   |   |   |-- ui/
|   |   |   |   |-- badge.tsx
|   |   |   |   |-- button.tsx
|   |   |   |   |-- card.tsx
|   |   |   |   |-- checkbox.tsx
|   |   |   |   |-- dialog.tsx
|   |   |   |   |-- dropdown-menu.tsx
|   |   |   |   |-- input.tsx
|   |   |   |   |-- label.tsx
|   |   |   |   |-- select.tsx
|   |   |   |   |-- separator.tsx
|   |   |   |   |-- sheet.tsx
|   |   |   |   |-- sidebar.tsx
|   |   |   |   |-- skeleton.tsx
|   |   |   |   |-- switch.tsx
|   |   |   |   |-- table.tsx
|   |   |   |   |-- tabs.tsx
|   |   |   |   |-- textarea.tsx
|   |   |   |   `-- tooltip.tsx
|   |   |   |-- usermanagement/
|   |   |   |   `-- fetchuser/
|   |   |   |       `-- userstable.tsx
|   |   |   |-- app-sidebar.tsx
|   |   |   |-- forgotpasswordform.tsx
|   |   |   |-- navbardashboard.tsx
|   |   |   |-- resetpasswordform.tsx
|   |   |   |-- signinform.tsx
|   |   |   `-- signupform.tsx
|   |   |-- configs/
|   |   |   `-- axios.config.ts
|   |   |-- contexts/
|   |   |   |-- NotificationContext.tsx
|   |   |   `-- SocketContext.tsx
|   |   |-- hooks/
|   |   |   |-- useAnalyticsQueries.ts
|   |   |   |-- useBranchQueries.ts
|   |   |   |-- useBranchSettingQueries.ts
|   |   |   |-- useCompanyQueries.ts
|   |   |   |-- useCustomerQueries.ts
|   |   |   |-- useHasPermission.ts
|   |   |   |-- useInvoices.ts
|   |   |   |-- use-mobile.ts
|   |   |   |-- use-notifications.ts
|   |   |   |-- usePartInventoryQueries.ts
|   |   |   |-- usePartRequestsQueries.ts
|   |   |   |-- useRentalQueries.ts
|   |   |   |-- useRolePermissions.ts
|   |   |   |-- useRvListingQueries.ts
|   |   |   |-- useSecurityQueries.ts
|   |   |   |-- useServiceAndManagementQueries.ts
|   |   |   |-- usesession.ts
|   |   |   |-- useTechnicianQueries.ts
|   |   |   |-- useTimeTracking.ts
|   |   |   `-- useUserQueries.ts
|   |   |-- layouts/
|   |   |   |-- protectroute.layout.tsx
|   |   |   `-- sidebar.layout.tsx
|   |   |-- lib/
|   |   |   |-- auth-client.ts
|   |   |   `-- utils.ts
|   |   |-- pages/
|   |   |   |-- branchdashboard.page.tsx
|   |   |   |-- branchmanagement.page.tsx
|   |   |   |-- branchreports.page.tsx
|   |   |   |-- branchsettings.page.tsx
|   |   |   |-- checkoutininspection.page.tsx
|   |   |   |-- clockinout.page.tsx
|   |   |   |-- createbranch.page.tsx
|   |   |   |-- customerdashboard.page.tsx
|   |   |   |-- customernotification.page.tsx
|   |   |   |-- customers.page.tsx
|   |   |   |-- customersettings.page.tsx
|   |   |   |-- dashboard.page.tsx
|   |   |   |-- editbranch.page.tsx
|   |   |   |-- forgot-password.page.tsx
|   |   |   |-- jobshistory.page.tsx
|   |   |   |-- notfound.page.tsx
|   |   |   |-- parts.page.tsx
|   |   |   |-- partscatelog.page.tsx
|   |   |   |-- partsinventorymanagement.page.tsx
|   |   |   |-- paymentinvoice.page.tsx
|   |   |   |-- rentalhistory.page.tsx
|   |   |   |-- rentalmanagement.page.tsx
|   |   |   |-- reportanalytics.page.tsx
|   |   |   |-- reset-password.page.tsx
|   |   |   |-- role-notifications.page.tsx
|   |   |   |-- rolespermission.page.tsx
|   |   |   |-- salesmanagement.page.tsx
|   |   |   |-- servicesmanagement.page.tsx
|   |   |   |-- servicestracking.page.tsx
|   |   |   |-- settings.page.tsx
|   |   |   |-- signin.page.tsx
|   |   |   |-- signup.page.tsx
|   |   |   |-- specificjob.page.tsx
|   |   |   |-- techniciandashboard.page.tsx
|   |   |   |-- technicians.page.tsx
|   |   |   |-- techniciansettings.page.tsx
|   |   |   |-- usermanagement.page.tsx
|   |   |   `-- verify-otp.page.tsx
|   |   |-- providers/
|   |   |   |-- table.provider.tsx
|   |   |   `-- user.provider.tsx
|   |   |-- routes/
|   |   |   `-- protectedroute.tsx
|   |   |-- services/
|   |   |   |-- analytics.service.ts
|   |   |   |-- branch.service.ts
|   |   |   |-- branchsetting.service.ts
|   |   |   |-- company.service.ts
|   |   |   |-- customer.service.ts
|   |   |   |-- invoice.service.ts
|   |   |   |-- partrequests.service.ts
|   |   |   |-- partsinventory.service.ts
|   |   |   |-- rental.service.ts
|   |   |   |-- rvlisting.service.ts
|   |   |   |-- serviceandmanagement.service.ts
|   |   |   |-- technician.service.ts
|   |   |   |-- time-tracking.service.ts
|   |   |   `-- user.service.ts
|   |   |-- utils/
|   |   |   |-- cn.utils.ts
|   |   |   |-- error.utils.ts
|   |   |   |-- export.utils.ts
|   |   |   |-- rolehelper.utils.ts
|   |   |   `-- security.utils.ts
|   |   |-- App.tsx
|   |   |-- index.css
|   |   |-- main.tsx
|   |   `-- router.tsx
|   |-- .dockerignore
|   |-- .env
|   |-- .gitignore
|   |-- components.json
|   |-- Dockerfile
|   |-- eslint.config.js
|   |-- index.html
|   |-- nginx.conf
|   |-- package.json
|   |-- README.md
|   |-- tsconfig.app.json
|   |-- tsconfig.json
|   |-- tsconfig.node.json
|   |-- vercel.json
|   `-- vite.config.ts
|-- monitoring/
|   `-- prometheus.yml
|-- .gitignore
|-- docker-compose.yml
`-- rv-rental.code-workspace
```

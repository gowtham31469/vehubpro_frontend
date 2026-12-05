import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import AdminCustomers from './pages/AdminCustomers'
import AdminConfiguration from './pages/AdminConfiguration'
import AdminServiceVehicles from './pages/AdminServiceVehicles'
import AdminServiceVehicleForm from './pages/AdminServiceVehicleForm'
import AdminServices from './pages/AdminServices'
import AdminReports from './pages/AdminReports'
import AdminInvoiceReport from './pages/AdminInvoiceReport'
import AdminJobCards from './pages/AdminJobCards'
import AdminJobCardEditor from './pages/AdminJobCardEditor'
import AdminInvoices from './pages/AdminInvoices'
import AdminInvoiceDetail from './pages/AdminInvoiceDetail'
import AdminQuotations from './pages/AdminQuotations'
import AdminProformaInvoices from './pages/AdminProformaInvoices'
import AdminProformaInvoiceDetail from './pages/AdminProformaInvoiceDetail'
import AdminCreditNotes from './pages/AdminCreditNotes'
import AdminCreditNoteDetail from './pages/AdminCreditNoteDetail'
import AdminVendors from './pages/AdminVendors'
import AdminVendorForm from './pages/AdminVendorForm'
import AdminVendorBills from './pages/AdminVendorBills'
import AdminVendorBillForm from './pages/AdminVendorBillForm'
import AdminVendorBillDetail from './pages/AdminVendorBillDetail'
import AdminVendorPayments from './pages/AdminVendorPayments'
import AdminVendorInsights from './pages/AdminVendorInsights'
import AdminQuotationEditor from './pages/AdminQuotationEditor'
import AdminQuotationDetail from './pages/AdminQuotationDetail'
import AdminInsights from './pages/AdminInsights'
import AdminUsers from './pages/AdminUsers'
import AdminPortfolio from './pages/AdminPortfolio'
import AdminPortfolioReports from './pages/AdminPortfolioReports'
import AdminVehicleSalesReport from './pages/AdminVehicleSalesReport'
import AdminInventoryVehicles from './pages/AdminInventoryVehicles'
import AdminInventoryVehicleForm from './pages/AdminInventoryVehicleForm'
import AdminVehicleDetail from './pages/AdminVehicleDetail'
import AdminVisitRequests from './pages/AdminVisitRequests'
import AdminLeads from './pages/AdminLeads'
import PublicHome from './pages/PublicHome'
import PublicInventoryListing from './pages/PublicInventoryListing'
import PublicServicesListing from './pages/PublicServicesListing'
import PublicVehicleDetail from './pages/PublicVehicleDetail'
import PublicContact from './pages/PublicContact'
import PublicCustomerLogin from './pages/PublicCustomerLogin'
import PublicCustomerSignup from './pages/PublicCustomerSignup'
import PublicCustomerAccount from './pages/PublicCustomerAccount'
import PublicCustomerWishlist from './pages/PublicCustomerWishlist'
import CheziyanCarsDemo from './pages/CheziyanCarsDemo'
import { isAuthenticated } from './utils/apiClient'

function RequireAuth() {
  if (!isAuthenticated()) {
    return <Navigate to="/admin" replace />
  }
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/" element={<PublicHome />} />
      <Route path="/portfolio/inventory" element={<PublicInventoryListing />} />
      <Route path="/portfolio/inventory/:id" element={<PublicVehicleDetail />} />
      <Route path="/portfolio/services" element={<PublicServicesListing />} />
      <Route path="/portfolio/contact" element={<PublicContact />} />
      <Route path="/portfolio/login" element={<PublicCustomerLogin />} />
      <Route path="/portfolio/signup" element={<PublicCustomerSignup />} />
      <Route path="/portfolio/account" element={<PublicCustomerAccount />} />
      <Route path="/portfolio/wishlist" element={<PublicCustomerWishlist />} />
      <Route path="/cheziyan-cars-demo" element={<CheziyanCarsDemo />} />
      <Route element={<RequireAuth />}>
        <Route path="/admin/insights" element={<AdminInsights />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/portfolio" element={<AdminPortfolio />} />
        <Route path="/admin/portfolio/reports" element={<AdminPortfolioReports />} />
        <Route path="/admin/portfolio/reports/sales" element={<AdminVehicleSalesReport />} />
        <Route path="/admin/portfolio/inventory" element={<AdminInventoryVehicles />} />
        <Route path="/admin/portfolio/inventory/new" element={<AdminInventoryVehicleForm />} />
        <Route path="/admin/portfolio/inventory/:id/edit" element={<AdminInventoryVehicleForm />} />
        <Route path="/admin/portfolio/inventory/:id" element={<AdminVehicleDetail />} />
        <Route path="/admin/portfolio/visit-requests" element={<AdminVisitRequests />} />
        <Route path="/admin/portfolio/leads" element={<AdminLeads />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/customers" element={<AdminCustomers />} />
        <Route path="/admin/service-vehicles" element={<AdminServiceVehicles />} />
        <Route path="/admin/service-vehicles/new" element={<AdminServiceVehicleForm />} />
        <Route path="/admin/service-vehicles/:id/edit" element={<AdminServiceVehicleForm />} />
        <Route path="/admin/job-cards" element={<AdminJobCards />} />
        <Route path="/admin/job-cards/new" element={<AdminJobCardEditor />} />
        <Route path="/admin/job-cards/:id" element={<AdminJobCardEditor />} />
        <Route path="/admin/invoices" element={<AdminInvoices />} />
        <Route path="/admin/invoices/:id" element={<AdminInvoiceDetail />} />
        <Route path="/admin/quotations" element={<AdminQuotations />} />
        <Route path="/admin/quotations/new" element={<AdminQuotationEditor />} />
        <Route path="/admin/quotations/:id/edit" element={<AdminQuotationEditor />} />
        <Route path="/admin/quotations/:id" element={<AdminQuotationDetail />} />
        <Route path="/admin/proforma-invoices" element={<AdminProformaInvoices />} />
        <Route path="/admin/proforma-invoices/:id" element={<AdminProformaInvoiceDetail />} />
        <Route path="/admin/credit-notes" element={<AdminCreditNotes />} />
        <Route path="/admin/credit-notes/:id" element={<AdminCreditNoteDetail />} />
        <Route path="/admin/vendors" element={<AdminVendors />} />
        <Route path="/admin/vendors/new" element={<AdminVendorForm />} />
        <Route path="/admin/vendors/:id/edit" element={<AdminVendorForm />} />
        <Route path="/admin/vendor-bills" element={<AdminVendorBills />} />
        <Route path="/admin/vendor-bills/new" element={<AdminVendorBillForm />} />
        <Route path="/admin/vendor-bills/:id" element={<AdminVendorBillDetail />} />
        <Route path="/admin/vendor-payments" element={<AdminVendorPayments />} />
        <Route path="/admin/vendor-insights" element={<AdminVendorInsights />} />
        <Route path="/admin/services" element={<AdminServices />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/reports/invoices" element={<AdminInvoiceReport />} />
        <Route path="/admin/configuration" element={<AdminConfiguration />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}

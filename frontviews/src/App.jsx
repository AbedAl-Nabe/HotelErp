import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom"
import LoginPage from "./pages/LoginPage"
import DashboardPage from "./pages/DashboardPage"
import LogsPage from "./pages/LogsPage"
import GuestsPage from "./pages/GuestsPage"
import RoomsPage from "./pages/RoomsPage"
import ServicesPage from "./pages/ServicesPage"
import ReservationsPage from "./pages/ReservationsPage"
import UserManagementPage from "./pages/UserManagementPage"
import ChargesPage from "./pages/ChargesPage"
import PaymentsPage from "./pages/PaymentsPage"
import UserActionsPage from "./pages/UserActionsPage"
import Sidebar from "./components/Sidebar"
import "../app/globals.css"
// import "./App.css"

const AppLayout = ({ children }) => {
  const location = useLocation()
  const isLoginPage = location.pathname === "/login"

  if (isLoginPage) {
    return <div className="luxury-bg min-h-screen">{children}</div>
  }

  return (
    <div className="flex h-screen luxury-bg">
      <Sidebar />
      <main className="flex-1 ml-16 lg:ml-64 overflow-auto">
        <div className="w-full min-h-full p-6 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-none">{children}</div>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <Router>
      <div className="App">
        <AppLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/logs" element={<LogsPage />} />
            <Route path="/guests" element={<GuestsPage />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/reservations" element={<ReservationsPage />} />
            <Route path="/user-management" element={<UserManagementPage />} />
            <Route path="/charges" element={<ChargesPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/user-actions" element={<UserActionsPage />} />
          </Routes>
        </AppLayout>
      </div>
    </Router>
  )
}

export default App

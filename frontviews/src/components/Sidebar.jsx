"use client"

import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  FileText,
  Users,
  Bed,
  Calendar,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Crown,
  Wrench,
  ChevronDown,
  ChevronUp,
  UserCog,
  Receipt,
} from "lucide-react"

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const location = useLocation()

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Guests", path: "/guests" },
    { icon: Bed, label: "Rooms", path: "/rooms" },
    { icon: Wrench, label: "Services", path: "/services" },
    { icon: Calendar, label: "Reservations", path: "/reservations" },
    { icon: Receipt, label: "Charges", path: "/charges" },
  ]

  const settingsItems = [
    { icon: FileText, label: "System Logs", path: "/logs" },
    { icon: UserCog, label: "User Management", path: "/user-management" },
  ]

  const handleLogout = () => {
    localStorage.removeItem("token")
    window.location.href = "/login"
  }

  const isSettingsActive = settingsItems.some((item) => location.pathname === item.path)

  return (
    <div
      className={`luxury-sidebar h-screen fixed left-0 top-0 z-50 transition-all duration-500 gpu-accelerated ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/30 gold-glow">
                <Crown className="w-6 h-6 text-black" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-sidebar-foreground luxury-text font-['Orbitron']">LuxuryOS</h1>
                <p className="text-xs text-yellow-400/90 font-medium tracking-wide">Premium Management</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2.5 rounded-xl hover:bg-sidebar-accent/20 transition-all duration-300 hover:text-yellow-400 gold-glow"
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5 text-sidebar-foreground" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-sidebar-foreground" />
            )}
          </button>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`sidebar-item flex items-center space-x-4 p-4 text-sidebar-foreground hover:text-yellow-400 font-medium ${
                    isActive ? "active" : ""
                  }`}
                  title={isCollapsed ? item.label : ""}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && <span className="font-medium tracking-wide font-['Inter']">{item.label}</span>}
                </Link>
              </li>
            )
          })}

          <li>
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={`sidebar-item flex items-center justify-between w-full p-4 text-sidebar-foreground hover:text-yellow-400 font-medium ${
                isSettingsActive ? "active" : ""
              }`}
              title={isCollapsed ? "Settings" : ""}
            >
              <div className="flex items-center space-x-4">
                <Settings className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="font-medium tracking-wide font-['Inter']">Settings</span>}
              </div>
              {!isCollapsed &&
                (isSettingsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
            </button>

            {isSettingsOpen && !isCollapsed && (
              <ul className="ml-6 mt-1 space-y-1 border-l border-sidebar-border pl-2">
                {settingsItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path

                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className={`sidebar-item flex items-center space-x-4 p-3 text-sidebar-foreground hover:text-yellow-400 font-medium text-sm ${
                          isActive ? "active" : ""
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="font-medium tracking-wide font-['Inter']">{item.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </li>
        </ul>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className={`sidebar-item flex items-center space-x-4 p-4 w-full text-left text-sidebar-foreground hover:text-red-400 transition-all duration-300 font-medium ${
            isCollapsed ? "justify-center" : ""
          }`}
          title={isCollapsed ? "Logout" : ""}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="font-medium tracking-wide">Logout</span>}
        </button>
      </div>
    </div>
  )
}

export default Sidebar

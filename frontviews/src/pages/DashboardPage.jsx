"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import DashboardStats from "../components/DashboardStats"
import QuickActions from "../components/QuickActions"
import "../styles/futuristic.css"

export default function DashboardPage() {
  const [user, setUser] = useState(null)
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem("token")
    const storedUser = localStorage.getItem("user")

    if (!token || !storedUser) {
      navigate("/login")
      return
    }

    try {
      setUser(JSON.parse(storedUser))
      fetchRecentActivity()
    } catch (err) {
      console.error("Failed to parse user info:", err)
      navigate("/login")
    }
  }, [navigate])

  const fetchRecentActivity = async () => {
    try {
      const token = localStorage.getItem("token")

      // Fetch recent reservations, payments, and charges for activity feed
      const [reservationsRes, paymentsRes, chargesRes] = await Promise.all([
        fetch("http://localhost:5000/api/reservations/get", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:5000/api/payments/all", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:5000/api/charges/get", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const activities = []

      if (reservationsRes.ok) {
        const reservations = await reservationsRes.json()
        reservations.slice(0, 3).forEach((reservation) => {
          activities.push({
            type: "reservation",
            message: `New reservation for Room ${reservation.room_id}`,
            time: new Date(reservation.created_at).toLocaleString(),
            status: reservation.status,
            icon: "calendar",
          })
        })
      }

      if (paymentsRes.ok) {
        const payments = await paymentsRes.json()
        payments.slice(0, 2).forEach((payment) => {
          activities.push({
            type: "payment",
            message: `Payment of $${payment.amount} received`,
            time: new Date(payment.created_at).toLocaleString(),
            status: "completed",
            icon: "credit-card",
          })
        })
      }

      if (chargesRes.ok) {
        const charges = await chargesRes.json()
        charges.slice(0, 2).forEach((charge) => {
          activities.push({
            type: "charge",
            message: `New charge: ${charge.service_name || "Service"} - $${charge.amount}`,
            time: new Date(charge.created_at).toLocaleString(),
            status: charge.status,
            icon: "receipt",
          })
        })
      }

      // Sort by most recent
      activities.sort((a, b) => new Date(b.time) - new Date(a.time))
      setRecentActivity(activities.slice(0, 5))
    } catch (error) {
      console.error("Error fetching recent activity:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case "reservation":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        )
      case "payment":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
        )
      case "charge":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        )
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        )
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center p-4">
        <div className="card-luxury p-12 rounded-2xl">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/30 border-t-primary mx-auto"></div>
          <p className="text-foreground mt-6 text-center text-xl font-semibold luxury-text">
            Loading your luxury dashboard...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen luxury-bg">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="card-luxury rounded-2xl p-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <h1 className="text-5xl lg:text-6xl font-bold text-foreground mb-3 tracking-tight">
                <span className="luxury-text">Luxury Hotel</span> Management
              </h1>
              <p className="text-muted-foreground text-xl font-medium">
                Welcome back, <span className="luxury-text font-semibold">{user.username}</span>
              </p>
              <p className="text-muted-foreground text-lg mt-1 capitalize">{user.role}</p>
            </div>
            <button onClick={handleLogout} className="btn-luxury">
              <svg className="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Logout
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <DashboardStats />
          <QuickActions />

          <div className="card-luxury rounded-2xl p-8">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-foreground mb-2">Recent Activity</h2>
              <p className="text-muted-foreground text-lg">Latest system activities and updates</p>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((index) => (
                  <div key={index} className="animate-pulse">
                    <div className="flex items-center justify-between p-6 bg-muted/10 rounded-xl">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-muted/20 rounded-full"></div>
                        <div className="h-4 bg-muted/20 rounded w-64"></div>
                      </div>
                      <div className="h-4 bg-muted/20 rounded w-24"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-card/5 border border-border/20 rounded-xl hover:bg-card/10 hover:border-border/40 transition-all duration-300 gold-glow group"
                    >
                      <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            activity.type === "payment"
                              ? "bg-success/20 text-success"
                              : activity.type === "reservation"
                                ? "bg-primary/20 text-primary"
                                : "bg-accent/20 text-accent"
                          }`}
                        >
                          {getActivityIcon(activity.type)}
                        </div>
                        <span className="text-foreground font-semibold text-lg group-hover:luxury-text transition-colors">
                          {activity.message}
                        </span>
                      </div>
                      <span className="luxury-text text-sm font-bold bg-primary/10 px-4 py-2 rounded-full border border-primary/30 hover:bg-primary/20 transition-colors">
                        {activity.time}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground text-lg">No recent activity to display</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"

export default function DashboardStats() {
  const [stats, setStats] = useState({
    totalRooms: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    totalRevenue: 0,
    totalReservations: 0,
    pendingPayments: 0,
    totalCharges: 0,
    occupancyRate: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token")

      // Fetch comprehensive data from all APIs
      const [roomsResponse, chargesResponse, paymentsResponse, reservationsResponse] = await Promise.all([
        fetch("http://localhost:5000/api/rooms", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
        fetch("http://localhost:5000/api/charges/get", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }).catch(() => ({ ok: false })),
        fetch("http://localhost:5000/api/payments/all", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }).catch(() => ({ ok: false })),
        fetch("http://localhost:5000/api/reservations/get", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }).catch(() => ({ ok: false })),
      ])

      let roomsData = []
      let chargesData = []
      let paymentsData = []
      let reservationsData = []

      if (roomsResponse.ok) {
        roomsData = await roomsResponse.json()
      }

      if (chargesResponse.ok) {
        chargesData = await chargesResponse.json()
      }

      if (paymentsResponse.ok) {
        paymentsData = await paymentsResponse.json()
      }

      if (reservationsResponse.ok) {
        reservationsData = await reservationsResponse.json()
      }

      // Calculate comprehensive statistics
      const occupiedRooms = roomsData.filter((room) => room.status === "Occupied").length
      const totalRooms = roomsData.length
      const availableRooms = roomsData.filter((room) => room.status === "Vacant").length
      const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0

      const totalRevenue = paymentsData.reduce((sum, payment) => sum + Number.parseFloat(payment.amount || 0), 0)
      const totalCharges = chargesData.reduce((sum, charge) => sum + Number.parseFloat(charge.amount || 0), 0)
      const pendingPayments = chargesData.reduce((sum, charge) => {
        const remaining = Number.parseFloat(charge.amount || 0) - Number.parseFloat(charge.paid_amount || 0)
        return sum + (remaining > 0 ? remaining : 0)
      }, 0)

      setStats({
        totalRooms,
        occupiedRooms,
        availableRooms,
        totalRevenue,
        totalReservations: reservationsData.length,
        pendingPayments,
        totalCharges,
        occupancyRate,
      })
    } catch (error) {
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const statsData = [
    {
      title: "Total Rooms",
      value: stats.totalRooms.toString(),
      change: "+2%",
      color: "text-primary",
      icon: "🏨",
      description: "Available rooms",
    },
    {
      title: "Occupancy Rate",
      value: `${stats.occupancyRate}%`,
      change: "+5%",
      color: "text-success",
      icon: "📊",
      description: "Current occupancy",
    },
    {
      title: "Available Rooms",
      value: stats.availableRooms.toString(),
      change: "-3%",
      color: "text-accent",
      icon: "🛏️",
      description: "Ready for guests",
    },
    {
      title: "Total Revenue",
      value: `$${stats.totalRevenue.toFixed(2)}`,
      change: "+8%",
      color: "text-success",
      icon: "💰",
      description: "Payments received",
    },
    {
      title: "Active Reservations",
      value: stats.totalReservations.toString(),
      change: "+12%",
      color: "text-primary",
      icon: "📅",
      description: "Current bookings",
    },
    {
      title: "Pending Payments",
      value: `$${stats.pendingPayments.toFixed(2)}`,
      change: "-5%",
      color: "text-warning",
      icon: "⏳",
      description: "Outstanding balance",
    },
    {
      title: "Total Charges",
      value: `$${stats.totalCharges.toFixed(2)}`,
      change: "+15%",
      color: "text-primary",
      icon: "🧾",
      description: "All service charges",
    },
    {
      title: "Occupied Rooms",
      value: stats.occupiedRooms.toString(),
      change: "+7%",
      color: "text-success",
      icon: "🔑",
      description: "Currently occupied",
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
          <div key={index} className="card-luxury p-6 animate-pulse">
            <div className="h-4 bg-muted/20 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-muted/20 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-muted/20 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => (
        <div key={index} className="card-luxury p-6 hover:gold-glow transition-all duration-300 group">
          <div className="flex items-start justify-between mb-4">
            <div className="text-2xl">{stat.icon}</div>
            <div className={`text-sm font-medium ${stat.color} bg-current/10 px-2 py-1 rounded-full`}>
              {stat.change}
            </div>
          </div>
          <div>
            <p className="text-muted-foreground text-sm font-medium mb-1">{stat.title}</p>
            <p className="text-3xl font-bold text-foreground mb-1 group-hover:luxury-text transition-colors">
              {stat.value}
            </p>
            <p className="text-muted-foreground text-xs">{stat.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

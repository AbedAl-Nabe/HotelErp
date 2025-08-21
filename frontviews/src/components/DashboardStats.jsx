"use client"

import { useState, useEffect } from "react"

export default function DashboardStats() {
  const [stats, setStats] = useState({
    totalRooms: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    totalCharges: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token")

      // Fetch rooms data
      const roomsResponse = await fetch("http://localhost:5000/api/rooms", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      // Fetch charges data
      const chargesResponse = await fetch("http://localhost:5000/api/charges/get", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (roomsResponse.ok && chargesResponse.ok) {
        const roomsData = await roomsResponse.json()
        const chargesData = await chargesResponse.json()

        const occupiedRooms = roomsData.filter((room) => room.status === "Occupied").length
        const totalRooms = roomsData.length
        const availableRooms = roomsData.filter((room) => room.status === "Vacant").length
        const totalRevenue = chargesData.reduce((sum, charge) => sum + Number.parseFloat(charge.amount || 0), 0)

        setStats({
          totalRooms,
          occupiedRooms,
          availableRooms,
          totalCharges: totalRevenue,
        })
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const statsData = [
    { title: "Total Rooms", value: stats.totalRooms.toString(), change: "+2%", color: "text-green-400" },
    { title: "Occupied Rooms", value: stats.occupiedRooms.toString(), change: "+5%", color: "text-green-400" },
    { title: "Available Rooms", value: stats.availableRooms.toString(), change: "-3%", color: "text-red-400" },
    { title: "Revenue Today", value: `$${stats.totalCharges.toFixed(2)}`, change: "+8%", color: "text-green-400" },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((index) => (
          <div key={index} className="bg-black/80 backdrop-blur-sm rounded-xl border border-yellow-500/20 p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-600 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-600 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => (
        <div key={index} className="bg-black/80 backdrop-blur-sm rounded-xl border border-yellow-500/20 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">{stat.title}</p>
              <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
            </div>
            <div className={`text-sm font-medium ${stat.color}`}>{stat.change}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

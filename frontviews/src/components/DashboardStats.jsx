export default function DashboardStats() {
  const stats = [
    { title: "Total Rooms", value: "150", change: "+2%", color: "text-green-400" },
    { title: "Occupied Rooms", value: "127", change: "+5%", color: "text-green-400" },
    { title: "Available Rooms", value: "23", change: "-3%", color: "text-red-400" },
    { title: "Revenue Today", value: "$12,450", change: "+8%", color: "text-green-400" },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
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

export default function QuickActions() {
  const actions = [
    { title: "New Reservation", description: "Create a new booking", icon: "📅" },
    { title: "Check In", description: "Process guest check-in", icon: "🔑" },
    { title: "Check Out", description: "Process guest check-out", icon: "🚪" },
    { title: "Room Status", description: "Update room availability", icon: "🏨" },
    { title: "Guest Management", description: "Manage guest information", icon: "👥" },
    { title: "Reports", description: "View analytics and reports", icon: "📊" },
  ]

  return (
    <div className="bg-black/80 backdrop-blur-sm rounded-xl border border-yellow-500/20 p-6">
      <h2 className="text-xl font-semibold text-yellow-400 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action, index) => (
          <button
            key={index}
            className="p-4 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg border border-yellow-500/10 hover:border-yellow-500/30 transition-all text-left group"
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{action.icon}</span>
              <div>
                <h3 className="text-white font-medium group-hover:text-yellow-400 transition-colors">{action.title}</h3>
                <p className="text-gray-400 text-sm">{action.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

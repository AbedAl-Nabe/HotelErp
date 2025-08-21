"use client"

import { useState, useEffect } from "react"
import { Bed, Plus, Settings, Users, Calendar, Search, Edit, Trash2, X, Filter } from "lucide-react"

const RoomsPage = () => {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [viewMode, setViewMode] = useState("cards") // "cards" or "table"
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [notification, setNotification] = useState({ show: false, message: "", type: "" })
  const [statusFilter, setStatusFilter] = useState("All")
  const [formData, setFormData] = useState({
    room_number: "",
    type: "",
    description: "",
    status: "Vacant",
  })

  useEffect(() => {
    fetchRooms()
  }, [])

  const fetchRooms = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      const response = await fetch("http://localhost:5000/api/rooms", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setRooms(data)
      } else {
        console.error("Failed to fetch rooms")
      }
    } catch (error) {
      console.error("Error fetching rooms:", error)
    } finally {
      setLoading(false)
    }
  }

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" })
    }, 3000)
  }

  const handleAddRoom = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("http://localhost:5000/api/rooms/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await fetchRooms()
        setShowAddModal(false)
        setFormData({ room_number: "", type: "", description: "", status: "Vacant" })
        showNotification("Room added successfully!")
      } else {
        showNotification("Failed to add room", "error")
      }
    } catch (error) {
      console.error("Error adding room:", error)
      showNotification("Error adding room", "error")
    }
  }

  const handleEditRoom = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:5000/api/rooms/update/${selectedRoom.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await fetchRooms()
        setShowEditModal(false)
        setSelectedRoom(null)
        setFormData({ room_number: "", type: "", description: "", status: "Vacant" })
        showNotification("Room updated successfully!")
      } else {
        showNotification("Failed to update room", "error")
      }
    } catch (error) {
      console.error("Error updating room:", error)
      showNotification("Error updating room", "error")
    }
  }

  const handleDeleteRoom = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:5000/api/rooms/${selectedRoom.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        await fetchRooms()
        setShowDeleteModal(false)
        setSelectedRoom(null)
        showNotification("Room deleted successfully!")
      } else {
        showNotification("Failed to delete room", "error")
      }
    } catch (error) {
      console.error("Error deleting room:", error)
      showNotification("Error deleting room", "error")
    }
  }

  const openEditModal = (room) => {
    setSelectedRoom(room)
    setFormData({
      room_number: room.room_number||"",
      type: room.type||"",
      description: room.description || "",
      status: room.status,
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (room) => {
    setSelectedRoom(room)
    setShowDeleteModal(true)
  }

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.description?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "All" || room.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredRooms.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedRooms = filteredRooms.slice(startIndex, startIndex + itemsPerPage)

  const getStatusColor = (status) => {
    switch (status) {
      case "Vacant":
        return "text-green-400 bg-green-400/10"
      case "Occupied":
        return "text-red-400 bg-red-400/10"
      case "Maintenance":
        return "text-yellow-400 bg-yellow-400/10"
      default:
        return "text-gray-400 bg-gray-400/10"
    }
  }

  return (
    <div className="space-y-6">
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
            notification.type === "success"
              ? "bg-green-500/20 border border-green-500/30 text-green-400"
              : "bg-red-500/20 border border-red-500/30 text-red-400"
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground luxury-text font-['Orbitron']">Rooms Management</h1>
          <p className="text-muted-foreground mt-2">Manage hotel rooms and their availability</p>
        </div>
        <button
          onClick={() => {
  // Reset form data to default values
  setFormData({ room_number: "", type: "", description: "", status: "Vacant" });
  // Show the Add Room modal
  setShowAddModal(true);
}}

          className="luxury-button flex items-center space-x-2 px-6 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30"
        >
          <Plus className="w-5 h-5" />
          <span>Add Room</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-400/10 rounded-xl">
              <Bed className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vacant</p>
              <p className="text-2xl font-bold text-foreground">
                {rooms.filter((room) => room.status === "Vacant").length}
              </p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-red-400/10 rounded-xl">
              <Users className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Occupied</p>
              <p className="text-2xl font-bold text-foreground">
                {rooms.filter((room) => room.status === "Occupied").length}
              </p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-yellow-400/10 rounded-xl">
              <Settings className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Maintenance</p>
              <p className="text-2xl font-bold text-foreground">
                {rooms.filter((room) => room.status === "Maintenance").length}
              </p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Calendar className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Rooms</p>
              <p className="text-2xl font-bold text-foreground">{rooms.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between px-6 py-4">
        <div className="relative max-w-lg w-full">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search rooms by number, type, status, or description..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="luxury-input pl-12 pr-4 py-3 w-full text-base"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Show:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                const newItemsPerPage = Number(e.target.value)
                setCurrentPage(1)
                setItemsPerPage(newItemsPerPage)
              }}
              className="luxury-input text-sm px-3 py-2 min-w-[70px]"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="luxury-input px-4 py-2 text-base min-w-[140px]"
            >
              <option value="All">All Status</option>
              <option value="Vacant">Vacant</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("cards")}
              className={`px-4 py-2 rounded-lg transition-colors ${
                viewMode === "cards"
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-accent/10 text-muted-foreground hover:bg-accent/20"
              }`}
            >
              Cards
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-4 py-2 rounded-lg transition-colors ${
                viewMode === "table"
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-accent/10 text-muted-foreground hover:bg-accent/20"
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      <div className="luxury-card border border-primary/20">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {viewMode === "cards" ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {paginatedRooms.map((room) => (
                    <div
                      key={room.id}
                      className="border border-border rounded-xl p-4 hover:bg-accent/5 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-foreground">Room {room.room_number}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
                          {room.status}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type:</span>
                          <span className="text-foreground font-medium">{room.type}</span>
                        </div>
                        {room.description && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Description:</span>
                            <span className="text-foreground font-medium text-right">{room.description}</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <button
                          onClick={() => openEditModal(room)}
                          className="flex-1 px-3 py-2 text-xs bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openDeleteModal(room)}
                          className="flex-1 px-3 py-2 text-xs bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Room Number</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Type</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Status</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Description</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Created</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRooms.map((room) => (
                      <tr key={room.id} className="border-b border-border hover:bg-accent/5">
                        <td className="px-3 py-2 text-sm text-foreground font-medium">Room {room.room_number}</td>
                        <td className="px-3 py-2 text-sm text-foreground">{room.type}</td>
                        <td className="px-3 py-2 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
                            {room.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-sm text-foreground">{room.description || "N/A"}</td>
                        <td className="px-3 py-2 text-sm text-muted-foreground">
                          {new Date(room.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-2 text-sm">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditModal(room)}
                              className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openDeleteModal(room)}
                              className="p-1 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <div className="flex items-center justify-between px-6 py-4 border-t border-border">
          <div className="text-base text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredRooms.length)} of{" "}
            {filteredRooms.length} rooms
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-accent/10 text-muted-foreground hover:bg-accent/20 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = i + 1
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                      currentPage === pageNum
                        ? "bg-primary/30 text-primary border border-primary/50"
                        : "bg-accent/10 text-muted-foreground hover:bg-accent/20 border border-border"
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-accent/10 text-muted-foreground hover:bg-accent/20 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Add New Room</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleAddRoom} className="space-y-8">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Room Number</label>
                <input
                  type="text"
                  value={formData.room_number}
                  onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Room Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Suite">Suite</option>
                  <option value="Deluxe">Deluxe</option>
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                >
                  <option value="Vacant">Vacant</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg min-h-[120px] resize-vertical"
                  rows={4}
                />
              </div>
              <div className="flex space-x-4 pt-6">
                <button type="submit" className="luxury-button flex-1 py-4 text-lg">
                  Add Room
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="luxury-button-secondary flex-1 py-4 text-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Edit Room</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleEditRoom} className="space-y-8">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Room Number</label>
                <input
                  type="text"
                  value={formData.room_number}
                  onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Room Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Suite">Suite</option>
                  <option value="Deluxe">Deluxe</option>
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                >
                  <option value="Vacant">Vacant</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg min-h-[120px] resize-vertical"
                  rows={4}
                />
              </div>
              <div className="flex space-x-4 pt-6">
                <button type="submit" className="luxury-button flex-1 py-4 text-lg">
                  Update Room
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false) }
                  className="luxury-button-secondary flex-1 py-4 text-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground luxury-text font-['Orbitron']">Confirm Delete</h2>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-foreground">
                Are you sure you want to delete Room{" "}
                <span className="font-semibold text-primary">{selectedRoom?.room_number}</span>?
              </p>
              <p className="text-muted-foreground text-sm">This action cannot be undone.</p>
            </div>
            <div className="flex space-x-3 pt-6">
              <button
                onClick={handleDeleteRoom}
                className="luxury-button bg-red-500/20 hover:bg-red-500/30 text-red-400 border-red-500/30 flex-1"
              >
                Delete
              </button>
              <button onClick={() => setShowDeleteModal(false)} className="luxury-button-secondary flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RoomsPage

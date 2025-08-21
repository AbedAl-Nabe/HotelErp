"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, Calendar, Bed, CheckCircle, X } from "lucide-react"

const ReservationsPage = () => {
  const [reservations, setReservations] = useState([])
  const [guests, setGuests] = useState([])
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [viewMode, setViewMode] = useState("table")
  const [notification, setNotification] = useState({ show: false, message: "", type: "" })

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showGuestModal, setShowGuestModal] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState(null)

  // Create reservation form states
  const [createStep, setCreateStep] = useState(1)
  const [selectedGuest, setSelectedGuest] = useState(null)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [checkInDate, setCheckInDate] = useState("")
  const [checkOutDate, setCheckOutDate] = useState("")
  const [reservationStatus, setReservationStatus] = useState("Checked-In")

  const [newGuest, setNewGuest] = useState({
    name: "",
    contact: "",
    id_Photo: "",
  })

  // Edit form
  const [editForm, setEditForm] = useState({
    guest_id: "",
    room_id: "",
    check_in: "",
    check_out: "",
    status: "",
  })

  const getAuthToken = () => localStorage.getItem("token")

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000)
  }

  // Fetch data
  const fetchReservations = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/reservations/get", {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })
      if (response.ok) {
        const data = await response.json()
        setReservations(data)
      }
    } catch (error) {
      console.error("Error fetching reservations:", error)
    }
  }

  const fetchGuests = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/guests/get", {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })
      if (response.ok) {
        const data = await response.json()
        setGuests(data)
      }
    } catch (error) {
      console.error("Error fetching guests:", error)
    }
  }

  const fetchRooms = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/rooms/?status=Vacant", {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })
      if (response.ok) {
        const data = await response.json()
        setRooms(data)
      }
    } catch (error) {
      console.error("Error fetching rooms:", error)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchReservations(), fetchGuests(), fetchRooms()])
      setLoading(false)
    }
    loadData()
  }, [])

  // Filter and search logic
  const filteredReservations = reservations.filter((reservation) => {
    const matchesSearch =
      reservation.guest_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.room_number?.toString().includes(searchTerm)
    const matchesStatus = statusFilter === "all" || reservation.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredReservations.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedReservations = filteredReservations.slice(startIndex, startIndex + itemsPerPage)

  // CRUD Operations
  const createReservation = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/reservations/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          room_id: selectedRoom.id,
          guest_id: selectedGuest.id,
          check_in: checkInDate,
          check_out: checkOutDate,
          status: reservationStatus,
        }),
      })

      if (response.ok) {
        await fetchReservations()
        resetCreateForm()
        setShowCreateModal(false)
        showNotification("Reservation created successfully!")
      }
    } catch (error) {
      console.error("Error creating reservation:", error)
      showNotification("Error creating reservation", "error")
    }
  }

  const updateReservation = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reservations/update/${selectedReservation.reservation_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getAuthToken()}`,
          },
          body: JSON.stringify(editForm),
        },
      )

      if (response.ok) {
        await fetchReservations()
        setShowEditModal(false)
        showNotification("Reservation updated successfully!")
      }
    } catch (error) {
      console.error("Error updating reservation:", error)
      showNotification("Error updating reservation", "error")
    }
  }

  const deleteReservation = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reservations/delete/${selectedReservation.reservation_id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        },
      )

      if (response.ok) {
        await fetchReservations()
        setShowDeleteModal(false)
        showNotification("Reservation deleted successfully!")
      }
    } catch (error) {
      console.error("Error deleting reservation:", error)
      showNotification("Error deleting reservation", "error")
    }
  }

 const checkoutReservation = async (reservation) => {
  try {
    // Update reservation status
    const resUpdateReservation = await fetch(
      `http://localhost:5000/api/reservations/update/${reservation.reservation_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({ status: "Checked-Out" }),
      }
    );

    if (!resUpdateReservation.ok) {
      const errData = await resUpdateReservation.json();
      throw new Error(errData.error || "Failed to update reservation");
    }

    // Fetch the current room data
    const resRoom = await fetch(
      `http://localhost:5000/api/rooms/${reservation.room_id}`,
      {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
      }
    );
    if (!resRoom.ok) throw new Error("Failed to fetch room");
    const roomData = await resRoom.json();

    // Update room status with all necessary fields
    const updatedRoom = { ...roomData, status: "Vacant" };

    const resUpdateRoom = await fetch(
      `http://localhost:5000/api/rooms/update/${reservation.room_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify(updatedRoom),
      }
    );

    if (!resUpdateRoom.ok) {
      const errData = await resUpdateRoom.json();
      throw new Error(errData.error || "Failed to update room");
    }

    // Refresh UI
    await fetchReservations();
    showNotification("Reservation checked out successfully!");
  } catch (error) {
    console.error("Error checking out reservation:", error);
    showNotification(error.message || "Error checking out reservation", "error");
  }
};



const cancelReservation = async (reservation) => {
  try {
    // 1️⃣ Update reservation status to "Cancelled" and send full details
    const resUpdateReservation = await fetch(
      `http://localhost:5000/api/reservations/update/${reservation.reservation_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({ ...reservation, status: "Cancelled" }), // send all details
      }
    );

    if (!resUpdateReservation.ok) {
      const errData = await resUpdateReservation.json();
      throw new Error(errData.error || "Failed to update reservation");
    }

    // 2️⃣ Fetch current room data
    const resRoom = await fetch(
      `http://localhost:5000/api/rooms/${reservation.room_id}`,
      {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
      }
    );

    if (!resRoom.ok) throw new Error("Failed to fetch room");
    const roomData = await resRoom.json();

    // 3️⃣ Update room status safely
    const updatedRoom = { ...roomData, status: "Vacant" };
    const resUpdateRoom = await fetch(
      `http://localhost:5000/api/rooms/update/${reservation.room_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify(updatedRoom),
      }
    );

    if (!resUpdateRoom.ok) {
      const errData = await resUpdateRoom.json();
      throw new Error(errData.error || "Failed to update room");
    }

    // 4️⃣ Refresh reservations in the UI
    await fetchReservations();
    showNotification("Reservation cancelled successfully!");
  } catch (error) {
    console.error("Error cancelling reservation:", error);
    showNotification(error.message || "Error cancelling reservation", "error");
  }
};



  const createNewGuest = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/guests/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify(newGuest),
      })

      if (response.ok) {
        const createdGuest = await response.json()
        await fetchGuests()
        setSelectedGuest(createdGuest)
        setShowGuestModal(false)
        setNewGuest({ name: "", contact: "", id_Photo: "" })
        showNotification("Guest created successfully!")
      }
    } catch (error) {
      console.error("Error creating guest:", error)
      showNotification("Error creating guest", "error")
    }
  }

  const resetCreateForm = () => {
    setCreateStep(1)
    setSelectedGuest(null)
    setSelectedRoom(null)
    setCheckInDate("")
    setCheckOutDate("")
    setReservationStatus("Checked-In")
  }

  const openEditModal = (reservation) => {
    setSelectedReservation(reservation)
    setEditForm({
      guest_id: reservation.guest_id,
      room_id: reservation.room_id,
      check_in: reservation.check_in ? new Date(reservation.check_in).toISOString().slice(0, 16) : "",
      check_out: reservation.check_out ? new Date(reservation.check_out).toISOString().slice(0, 16) : "",
      status: reservation.status,
    })
    setShowEditModal(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Checked-In":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "Checked-Out":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "Cancelled":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const vacantRooms = rooms.filter((room) => room.status === "Vacant")

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl text-primary">Loading reservations...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            notification.type === "error"
              ? "bg-red-500/20 border border-red-500/30 text-red-400"
              : "bg-green-500/20 border border-green-500/30 text-green-400"
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-foreground luxury-text font-['Orbitron']">Reservations Management</h1>
          <p className="text-lg text-muted-foreground mt-2">Manage hotel reservations, check-ins, and check-outs</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="luxury-button px-6 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Reservation
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative max-w-2xl flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Search by guest name or room number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="luxury-input w-full pl-12 pr-4 py-3 text-base"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="luxury-input px-4 py-3 text-base min-w-[150px]"
          >
            <option value="all">All Status</option>
            <option value="Checked-In">Checked-In</option>
            <option value="Checked-Out">Checked-Out</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value))
              setCurrentPage(1)
            }}
            className="luxury-input px-4 py-3 text-base min-w-[100px]"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("table")}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === "table"
                ? "bg-primary/20 text-primary"
                : "bg-accent/10 text-muted-foreground hover:text-foreground"
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode("cards")}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === "cards"
                ? "bg-primary/20 text-primary"
                : "bg-accent/10 text-muted-foreground hover:text-foreground"
            }`}
          >
            Cards
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === "table" ? (
        <div className="luxury-card border border-border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Guest Name</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Room Number</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Room Type</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Check-in</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Check-out</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Status</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedReservations.map((reservation) => (
                  <tr key={reservation.reservation_id} className="border-b border-border/50 hover:bg-accent/5">
                    <td className="px-3 py-2 text-sm text-foreground">{reservation.guest_name}</td>
                    <td className="px-3 py-2 text-sm text-foreground">{reservation.room_number}</td>
                    <td className="px-3 py-2 text-sm text-foreground">{reservation.room_type}</td>
                    <td className="px-3 py-2 text-sm text-foreground">
                      {new Date(reservation.check_in).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2 text-sm text-foreground">
                      {new Date(reservation.check_out).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(reservation.status)}`}
                      >
                        {reservation.status}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(reservation)}
                          className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedReservation(reservation)
                            setShowDeleteModal(true)
                          }}
                          className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        {reservation.status === "Checked-In" && (
                          <>
                            <button
                              onClick={() => checkoutReservation(reservation)}
                              className="p-1.5 text-green-400 hover:text-green-300 hover:bg-green-500/10 rounded transition-all"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => cancelReservation(reservation)}
                              className="p-1.5 text-orange-400 hover:text-orange-300 hover:bg-orange-500/10 rounded transition-all"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border">
            <div className="text-base text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredReservations.length)} of{" "}
              {filteredReservations.length} reservations
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm border border-border rounded-lg hover:bg-accent/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm bg-primary/10 border border-primary/20 rounded-lg text-primary font-medium">
                {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm border border-border rounded-lg hover:bg-accent/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedReservations.map((reservation) => (
            <div key={reservation.reservation_id} className="luxury-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{reservation.guest_name}</h3>
                  <p className="text-sm text-muted-foreground">Room {reservation.room_number}</p>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(reservation.status)}`}
                >
                  {reservation.status}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Bed className="w-4 h-4" />
                  <span>{reservation.room_type}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(reservation.check_in).toLocaleDateString()} -{" "}
                    {new Date(reservation.check_out).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(reservation)}
                  className="flex-1 px-3 py-2 text-sm bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-all"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    setSelectedReservation(reservation)
                    setShowDeleteModal(true)
                  }}
                  className="flex-1 px-3 py-2 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all"
                >
                  Delete
                </button>
                {reservation.status === "Checked-In" && (
                  <>
                    <button
                      onClick={() => checkoutReservation(reservation)}
                      className="flex-1 px-3 py-2 text-sm bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg hover:bg-green-500/20 transition-all"
                    >
                      Checkout
                    </button>
                    <button
                      onClick={() => cancelReservation(reservation)}
                      className="flex-1 px-3 py-2 text-sm bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg hover:bg-orange-500/20 transition-all"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Reservation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-8 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">
                Create New Reservation - Step {createStep} of 3
              </h2>
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  resetCreateForm()
                }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8">
              {createStep === 1 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-foreground">Select Guest</h3>
                  <div className="space-y-4">
                    <select
                      value={selectedGuest?.id || ""}
                      onChange={(e) => {
                        const guest = guests.find((g) => g.id === Number.parseInt(e.target.value))
                        setSelectedGuest(guest)
                      }}
                      className="luxury-input w-full px-6 py-4 text-lg"
                    >
                      <option value="">Select a guest...</option>
                      {guests.map((guest) => (
                        <option key={guest.id} value={guest.id}>
                          {guest.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setShowGuestModal(true)}
                      className="w-full px-6 py-4 bg-accent/10 border border-accent/20 text-foreground rounded-lg hover:bg-accent/20 transition-all text-lg"
                    >
                      + Create New Guest
                    </button>
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={() => setCreateStep(2)}
                      disabled={!selectedGuest}
                      className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next: Select Room
                    </button>
                  </div>
                </div>
              )}

              {createStep === 2 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-foreground">Select Vacant Room</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                    {vacantRooms.map((room) => (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoom(room)}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          selectedRoom?.id === room.id
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50 hover:bg-accent/5"
                        }`}
                      >
                        <div className="font-semibold text-foreground">Room {room.room_number}</div>
                        <div className="text-sm text-muted-foreground">{room.type}</div>
                        <div className="text-xs text-muted-foreground mt-1">{room.description}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between">
                    <button
                      onClick={() => setCreateStep(1)}
                      className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                    >
                      Back: Select Guest
                    </button>
                    <button
                      onClick={() => setCreateStep(3)}
                      disabled={!selectedRoom}
                      className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next: Set Dates
                    </button>
                  </div>
                </div>
              )}

              {createStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-foreground">Set Check-in & Check-out Dates</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-base font-medium text-foreground mb-3">Check-in Date</label>
                      <input
                        type="datetime-local"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        className="luxury-input w-full px-6 py-4 text-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-base font-medium text-foreground mb-3">Check-out Date</label>
                      <input
                        type="datetime-local"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        className="luxury-input w-full px-6 py-4 text-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-base font-medium text-foreground mb-3">Status</label>
                    <select
                      value={reservationStatus}
                      onChange={(e) => setReservationStatus(e.target.value)}
                      className="luxury-input w-full px-6 py-4 text-lg"
                    >
                      <option value="Checked-In">Checked-In</option>
                      <option value="Checked-Out">Checked-Out</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="flex justify-between">
                    <button
                      onClick={() => setCreateStep(2)}
                      className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                    >
                      Back: Select Room
                    </button>
                    <button
                      onClick={createReservation}
                      disabled={!checkInDate || !checkOutDate}
                      className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Create Reservation
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Guest Modal */}
      {showGuestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-lg">
            <div className="flex items-center justify-between p-8 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Create New Guest</h2>
              <button
                onClick={() => setShowGuestModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Name</label>
                <input
                  type="text"
                  value={newGuest.name}
                  onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
                  className="luxury-input w-full px-6 py-4 text-lg"
                  placeholder="Enter guest name"
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Contact</label>
                <input
                  type="text"
                  value={newGuest.contact}
                  onChange={(e) => setNewGuest({ ...newGuest, contact: e.target.value })}
                  className="luxury-input w-full px-6 py-4 text-lg"
                  placeholder="Enter contact information"
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">ID Photo</label>
                <input
                  type="text"
                  value={newGuest.id_Photo}
                  onChange={(e) => setNewGuest({ ...newGuest, id_Photo: e.target.value })}
                  className="luxury-input w-full px-6 py-4 text-lg"
                  placeholder="Enter ID photo filename"
                />
              </div>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setShowGuestModal(false)}
                  className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={createNewGuest}
                  className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300"
                >
                  Create Guest
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedReservation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-2xl">
            <div className="flex items-center justify-between p-8 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Edit Reservation</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Guest</label>
                  <select
                    value={editForm.guest_id}
                    onChange={(e) => setEditForm({ ...editForm, guest_id: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                  >
                    {guests.map((guest) => (
                      <option key={guest.id} value={guest.id}>
                        {guest.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Room</label>
                  <select
                    value={editForm.room_id}
                    onChange={(e) => setEditForm({ ...editForm, room_id: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                  >
                    {rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        Room {room.room_number} - {room.type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Check-in Date</label>
                  <input
                    type="datetime-local"
                    value={editForm.check_in}
                    onChange={(e) => setEditForm({ ...editForm, check_in: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                  />
                </div>
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Check-out Date</label>
                  <input
                    type="datetime-local"
                    value={editForm.check_out}
                    onChange={(e) => setEditForm({ ...editForm, check_out: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="luxury-input w-full px-6 py-4 text-lg"
                >
                  <option value="Checked-In">Checked-In</option>
                  <option value="Checked-Out">Checked-Out</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={updateReservation}
                  className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300"
                >
                  Update Reservation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedReservation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-md">
            <div className="p-8">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 bg-red-500/20 rounded-full">
                <Trash2 className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-center text-foreground mb-4 luxury-text font-['Orbitron']">
                Delete Reservation
              </h2>
              <p className="text-center text-muted-foreground mb-8 text-lg">
                Are you sure you want to delete the reservation for <strong>{selectedReservation.guest_name}</strong>?
                This action cannot be undone.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteReservation}
                  className="flex-1 px-6 py-3 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReservationsPage

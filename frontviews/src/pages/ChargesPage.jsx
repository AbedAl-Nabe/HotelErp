"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, DollarSign, Receipt, Clock, CheckCircle, X, Filter } from "lucide-react"

const ChargesPage = () => {
  const [charges, setCharges] = useState([])
  const [reservations, setReservations] = useState([])
  const [services, setServices] = useState([])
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
  const [showServiceModal, setShowServiceModal] = useState(false)
  const [selectedCharge, setSelectedCharge] = useState(null)

  // Create charge form states
  const [createStep, setCreateStep] = useState(1)
  const [selectedReservation, setSelectedReservation] = useState(null)
  const [selectedService, setSelectedService] = useState(null)
  const [chargeDescription, setChargeDescription] = useState("")
  const [chargeQuantity, setChargeQuantity] = useState(1)

  // New service form
  const [newService, setNewService] = useState({
    name: "",
    description: "",
    base_price: "",
  })

  // Edit form
  const [editForm, setEditForm] = useState({
    status: "",
    quantity: "",
    description: "",
  })

  const getAuthToken = () => localStorage.getItem("token")

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" })
    }, 3000)
  }

  const enrichChargesWithDetails = (chargesData, reservationsData) => {
    return chargesData.map((charge) => {
      const reservation = reservationsData.find(
        (res) => res.guest_id === charge.guest_id && res.room_id === charge.room_id,
      )
      return {
        ...charge,
        guest_name: reservation ? reservation.guest_name : `Guest ID: ${charge.guest_id}`,
        room_number: reservation ? reservation.room_number : `Room ID: ${charge.room_id}`,
      }
    })
  }

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true)
      try {
        const token = getAuthToken()

        // Fetch charges with error handling
        let chargesData = []
        try {
          const chargesResponse = await fetch("http://localhost:5000/api/charges/get", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          })

          if (chargesResponse.ok) {
            chargesData = await chargesResponse.json()
          } else {
            console.log("[v0] Charges API returned error, using empty array")
            chargesData = []
          }
        } catch (error) {
          console.error("[v0] Error fetching charges:", error)
          chargesData = []
        }

        // Fetch reservations with error handling
        let reservationsData = []
        try {
          const reservationsResponse = await fetch("http://localhost:5000/api/reservations/get", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          })

          if (reservationsResponse.ok) {
            reservationsData = await reservationsResponse.json()
          } else {
            console.log("[v0] Reservations API returned error, using empty array")
            reservationsData = []
          }
        } catch (error) {
          console.error("[v0] Error fetching reservations:", error)
          reservationsData = []
        }

        // Fetch services with error handling
        let servicesData = []
        try {
          const servicesResponse = await fetch("http://localhost:5000/api/services/get", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          })

          if (servicesResponse.ok) {
            servicesData = await servicesResponse.json()
          } else {
            console.log("[v0] Services API returned error, using empty array")
            servicesData = []
          }
        } catch (error) {
          console.error("[v0] Error fetching services:", error)
          servicesData = []
        }

        const enrichedCharges =
          chargesData.length > 0 && reservationsData.length > 0
            ? enrichChargesWithDetails(chargesData, reservationsData)
            : chargesData

        setCharges(enrichedCharges)
        setReservations(reservationsData)
        setServices(servicesData)

        if (chargesData.length > 0 || reservationsData.length > 0 || servicesData.length > 0) {
          console.log("[v0] Data loaded successfully")
        } else {
          showNotification("No data available or API endpoints not responding", "error")
        }
      } catch (error) {
        console.error("[v0] Error in fetchAllData:", error)
        showNotification("Error loading data", "error")
        setCharges([])
        setReservations([])
        setServices([])
      } finally {
        setLoading(false)
      }
    }

    fetchAllData()
  }, [])

  const handleCreateCharge = async (e) => {
    e.preventDefault()
    try {
      const token = getAuthToken()
      const response = await fetch("http://localhost:5000/api/charges/create", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reservation_id: selectedReservation.reservation_id,
          service_id: selectedService.id,
          description: chargeDescription,
          quantity: chargeQuantity,
        }),
      })

      if (response.ok) {
        const fetchAllData = async () => {
          const token = getAuthToken()
          const chargesResponse = await fetch("http://localhost:5000/api/charges/get", {
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          })
          if (chargesResponse.ok) {
            const chargesData = await chargesResponse.json()
            const enrichedCharges = enrichChargesWithDetails(chargesData, reservations)
            setCharges(enrichedCharges)
          }
        }
        await fetchAllData()
        setShowCreateModal(false)
        resetCreateForm()
        showNotification("Charge created successfully!")
      } else {
        showNotification("Failed to create charge", "error")
      }
    } catch (error) {
      console.error("Error creating charge:", error)
      showNotification("Error creating charge", "error")
    }
  }

  const handleCreateService = async (e) => {
    e.preventDefault()
    try {
      const token = getAuthToken()
      const response = await fetch("http://localhost:5000/api/services/create", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newService.name,
          description: newService.description,
          base_price: Number.parseFloat(newService.base_price),
        }),
      })

      if (response.ok) {
        const servicesResponse = await fetch("http://localhost:5000/api/services/get", {
          headers: { Authorization: `Bearer ${getAuthToken()}`, "Content-Type": "application/json" },
        })
        if (servicesResponse.ok) {
          const servicesData = await servicesResponse.json()
          setServices(servicesData)
        }
        setShowServiceModal(false)
        setNewService({ name: "", description: "", base_price: "" })
        showNotification("Service created successfully!")
      } else {
        showNotification("Failed to create service", "error")
      }
    } catch (error) {
      console.error("Error creating service:", error)
      showNotification("Error creating service", "error")
    }
  }

  const handleEditCharge = async (e) => {
    e.preventDefault()
    try {
      const token = getAuthToken()
      const updateData = {}

      if (editForm.status) updateData.status = editForm.status
      if (editForm.quantity) updateData.quantity = Number.parseInt(editForm.quantity)
      if (editForm.description) updateData.description = editForm.description

      const response = await fetch(`http://localhost:5000/api/charges/update/${selectedCharge.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        const chargesResponse = await fetch("http://localhost:5000/api/charges/get", {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        })
        if (chargesResponse.ok) {
          const chargesData = await chargesResponse.json()
          const enrichedCharges = enrichChargesWithDetails(chargesData, reservations)
          setCharges(enrichedCharges)
        }
        setShowEditModal(false)
        setSelectedCharge(null)
        setEditForm({ status: "", quantity: "", description: "" })
        showNotification("Charge updated successfully!")
      } else {
        showNotification("Failed to update charge", "error")
      }
    } catch (error) {
      console.error("Error updating charge:", error)
      showNotification("Error updating charge", "error")
    }
  }

  const handleDeleteCharge = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch(`http://localhost:5000/api/charges/delete/${selectedCharge.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const chargesResponse = await fetch("http://localhost:5000/api/charges/get", {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        })
        if (chargesResponse.ok) {
          const chargesData = await chargesResponse.json()
          const enrichedCharges = enrichChargesWithDetails(chargesData, reservations)
          setCharges(enrichedCharges)
        }
        setShowDeleteModal(false)
        setSelectedCharge(null)
        showNotification("Charge deleted successfully!")
      } else {
        showNotification("Failed to delete charge", "error")
      }
    } catch (error) {
      console.error("Error deleting charge:", error)
      showNotification("Error deleting charge", "error")
    }
  }

  const resetCreateForm = () => {
    setCreateStep(1)
    setSelectedReservation(null)
    setSelectedService(null)
    setChargeDescription("")
    setChargeQuantity(1)
  }

  const openEditModal = (charge) => {
    setSelectedCharge(charge)
    setEditForm({
      status: charge.status,
      quantity: charge.quantity.toString(),
      description: charge.description,
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (charge) => {
    setSelectedCharge(charge)
    setShowDeleteModal(true)
  }

  const filteredCharges = charges.filter((charge) => {
    const matchesSearch =
      charge.service_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      charge.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      charge.guest_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      charge.room_number?.toString().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || charge.status.toLowerCase() === statusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredCharges.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedCharges = filteredCharges.slice(startIndex, startIndex + itemsPerPage)

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case "PENDING":
        return "text-yellow-400 bg-yellow-400/10"
      case "PAYED":
      case "PAID":
        return "text-green-400 bg-green-400/10"
      case "CANCELLED":
        return "text-red-400 bg-red-400/10"
      default:
        return "text-gray-400 bg-gray-400/10"
    }
  }

  const calculateAmount = () => {
    if (selectedService && chargeQuantity) {
      return (Number.parseFloat(selectedService.base_price) * chargeQuantity).toFixed(2)
    }
    return "0.00"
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
          <h1 className="text-3xl font-bold text-foreground luxury-text font-['Orbitron']">Charges Management</h1>
          <p className="text-muted-foreground mt-2">Manage guest charges and service billing</p>
        </div>
        <button
          onClick={() => {
            resetCreateForm()
            setShowCreateModal(true)
          }}
          className="luxury-button flex items-center space-x-2 px-6 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30"
        >
          <Plus className="w-5 h-5" />
          <span>Add Charge</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-yellow-400/10 rounded-xl">
              <Clock className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-foreground">
                {charges.filter((charge) => charge.status === "PENDING").length}
              </p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-400/10 rounded-xl">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Paid</p>
              <p className="text-2xl font-bold text-foreground">
                {charges.filter((charge) => charge.status === "PAYED" || charge.status === "PAID").length}
              </p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-foreground">
                ${charges.reduce((sum, charge) => sum + Number.parseFloat(charge.amount || 0), 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-400/10 rounded-xl">
              <Receipt className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Charges</p>
              <p className="text-2xl font-bold text-foreground">{charges.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between px-6 py-4">
        <div className="relative max-w-lg w-full">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search charges by service, description, guest, or room..."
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
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="payed">Paid</option>
              <option value="cancelled">Cancelled</option>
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

      {/* Data Display */}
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
                  {paginatedCharges.map((charge) => (
                    <div
                      key={charge.id}
                      className="border border-border rounded-xl p-4 hover:bg-accent/5 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-foreground">{charge.service_name}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(charge.status)}`}>
                          {charge.status}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Room:</span>
                          <span className="text-foreground font-medium">{charge.room_number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Quantity:</span>
                          <span className="text-foreground font-medium">{charge.quantity}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Amount:</span>
                          <span className="text-foreground font-medium">${charge.amount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Remaining:</span>
                          <span className="text-foreground font-medium">
                            $
                            {(Number.parseFloat(charge.amount) - Number.parseFloat(charge.paid_amount || 0)).toFixed(2)}
                          </span>
                        </div>
                        {charge.description && (
                          <div className="mt-2">
                            <span className="text-muted-foreground text-xs">Description:</span>
                            <p className="text-foreground text-xs mt-1">{charge.description}</p>
                          </div>
                        )}
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <button
                          onClick={() => openEditModal(charge)}
                          className="flex-1 px-3 py-2 text-xs bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openDeleteModal(charge)}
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
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Service</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Room</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Guest</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Quantity</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Amount</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Remaining</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Status</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Date</th>
                      <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCharges.map((charge) => (
                      <tr key={charge.id} className="border-b border-border hover:bg-accent/5">
                        <td className="px-3 py-2 text-sm text-foreground font-medium">{charge.service_name}</td>
                        <td className="px-3 py-2 text-sm text-foreground">{charge.room_number}</td>
                        <td className="px-3 py-2 text-sm text-foreground">{charge.guest_name || "N/A"}</td>
                        <td className="px-3 py-2 text-sm text-foreground">{charge.quantity}</td>
                        <td className="px-3 py-2 text-sm text-foreground font-medium">${charge.amount}</td>
                        <td className="px-3 py-2 text-sm text-foreground font-medium">
                          ${(Number.parseFloat(charge.amount) - Number.parseFloat(charge.paid_amount || 0)).toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(charge.status)}`}
                          >
                            {charge.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-sm text-muted-foreground">
                          {new Date(charge.charged_at).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-2 text-sm">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditModal(charge)}
                              className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openDeleteModal(charge)}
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

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border">
          <div className="text-base text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredCharges.length)} of{" "}
            {filteredCharges.length} charges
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

      {/* Create Charge Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Add New Charge</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>

            {createStep === 1 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-foreground mb-4">Step 1: Select Reservation</h3>
                <div className="grid grid-cols-1 gap-4 max-h-96 overflow-y-auto">
                  {reservations.map((reservation) => (
                    <div
                      key={reservation.reservation_id}
                      onClick={() => {
                        setSelectedReservation(reservation)
                        setCreateStep(2)
                      }}
                      className={`p-4 border rounded-xl cursor-pointer transition-colors hover:bg-accent/10 ${
                        selectedReservation?.reservation_id === reservation.reservation_id
                          ? "border-primary bg-primary/10"
                          : "border-border"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-foreground">{reservation.guest_name}</h4>
                          <p className="text-sm text-muted-foreground">Room {reservation.room_number}</p>
                          <p className="text-sm text-muted-foreground">{reservation.room_type}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              reservation.status === "Checked-In"
                                ? "text-green-400 bg-green-400/10"
                                : "text-yellow-400 bg-yellow-400/10"
                            }`}
                          >
                            {reservation.status}
                          </span>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(reservation.check_in).toLocaleDateString()} -{" "}
                            {new Date(reservation.check_out).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {createStep === 2 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-foreground">Step 2: Select Service</h3>
                  <button
                    onClick={() => setShowServiceModal(true)}
                    className="px-4 py-2 bg-secondary/20 text-secondary border border-secondary/30 rounded-lg hover:bg-secondary/30 transition-colors text-sm"
                  >
                    Add New Service
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      onClick={() => {
                        setSelectedService(service)
                        setCreateStep(3)
                      }}
                      className={`p-4 border rounded-xl cursor-pointer transition-colors hover:bg-accent/10 ${
                        selectedService?.id === service.id ? "border-primary bg-primary/10" : "border-border"
                      }`}
                    >
                      <h4 className="font-semibold text-foreground">{service.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
                      <p className="text-lg font-bold text-primary">${service.base_price}</p>
                    </div>
                  ))}
                </div>
                <button onClick={() => setCreateStep(1)} className="luxury-button-secondary px-6 py-2">
                  Back
                </button>
              </div>
            )}

            {createStep === 3 && (
              <form onSubmit={handleCreateCharge} className="space-y-6">
                <h3 className="text-xl font-semibold text-foreground mb-4">Step 3: Charge Details</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Selected Reservation</label>
                      <div className="p-3 bg-accent/10 rounded-lg">
                        <p className="font-semibold text-foreground">{selectedReservation?.guest_name}</p>
                        <p className="text-sm text-muted-foreground">Room {selectedReservation?.room_number}</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Selected Service</label>
                      <div className="p-3 bg-accent/10 rounded-lg">
                        <p className="font-semibold text-foreground">{selectedService?.name}</p>
                        <p className="text-sm text-muted-foreground">${selectedService?.base_price} per unit</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        value={chargeQuantity}
                        onChange={(e) => setChargeQuantity(Number.parseInt(e.target.value) || 1)}
                        className="luxury-input w-full px-4 py-3"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Total Amount</label>
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <p className="text-2xl font-bold text-primary">${calculateAmount()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                  <textarea
                    value={chargeDescription}
                    onChange={(e) => setChargeDescription(e.target.value)}
                    className="luxury-input w-full px-4 py-3 min-h-[100px] resize-vertical"
                    placeholder="Additional details about this charge..."
                    required
                  />
                </div>

                <div className="flex space-x-4 pt-6">
                  <button type="submit" className="luxury-button flex-1 py-3">
                    Create Charge
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateStep(2)}
                    className="luxury-button-secondary flex-1 py-3"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Create Service Modal */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Add New Service</h2>
              <button
                onClick={() => setShowServiceModal(false)}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleCreateService} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Service Name</label>
                <input
                  type="text"
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  className="luxury-input w-full px-4 py-3"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                <textarea
                  value={newService.description}
                  onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                  className="luxury-input w-full px-4 py-3 min-h-[100px] resize-vertical"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Base Price</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newService.base_price}
                  onChange={(e) => setNewService({ ...newService, base_price: e.target.value })}
                  className="luxury-input w-full px-4 py-3"
                  required
                />
              </div>
              <div className="flex space-x-4 pt-6">
                <button type="submit" className="luxury-button flex-1 py-3">
                  Create Service
                </button>
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="luxury-button-secondary flex-1 py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Charge Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Edit Charge</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleEditCharge} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="luxury-input w-full px-4 py-3"
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAYED">Paid</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={editForm.quantity}
                  onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                  className="luxury-input w-full px-4 py-3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="luxury-input w-full px-4 py-3 min-h-[100px] resize-vertical"
                />
              </div>
              <div className="flex space-x-4 pt-6">
                <button type="submit" className="luxury-button flex-1 py-3">
                  Update Charge
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="luxury-button-secondary flex-1 py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
                Are you sure you want to delete the charge for{" "}
                <span className="font-semibold text-primary">{selectedCharge?.service_name}</span>?
              </p>
              <p className="text-muted-foreground text-sm">This action cannot be undone.</p>
            </div>
            <div className="flex space-x-3 pt-6">
              <button
                onClick={handleDeleteCharge}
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

export default ChargesPage

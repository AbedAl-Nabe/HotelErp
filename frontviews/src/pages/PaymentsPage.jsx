"use client"

import { useState, useEffect } from "react"
import { Search, Edit, Trash2, CreditCard, DollarSign, Receipt, Calendar, X, Building } from "lucide-react"

const PaymentsPage = () => {
  // Data states
  const [payments, setPayments] = useState([])
  const [reservations, setReservations] = useState([])
  const [charges, setCharges] = useState([])
  const [loading, setLoading] = useState(true)

  // UI states
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [viewMode, setViewMode] = useState("table")
  const [notification, setNotification] = useState({ show: false, message: "", type: "" })

  // Modal states
  const [showManualPaymentModal, setShowManualPaymentModal] = useState(false)
  const [showAutoPaymentModal, setShowAutoPaymentModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showPaymentDetailsModal, setShowPaymentDetailsModal] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [selectedReservation, setSelectedReservation] = useState(null)

  // Form states for manual payment
  const [manualPaymentForm, setManualPaymentForm] = useState({
    reservation_id: "",
    charge_ids: [],
    amount: "",
    method: "Cash",
    notes: "",
  })

  // Form states for auto payment
  const [autoPaymentForm, setAutoPaymentForm] = useState({
    reservation_id: "",
    amount: "",
    method: "Cash",
    notes: "",
  })

  const [paymentSummary, setPaymentSummary] = useState(null)
  const [loadingSummary, setLoadingSummary] = useState(false)

  // Statistics
  const [paymentStats, setPaymentStats] = useState({
    totalPayments: 0,
    totalAmount: 0,
    pendingCharges: 0,
    paidCharges: 0,
  })

  const getAuthToken = () => localStorage.getItem("token")

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000)
  }

  const fetchAllPayments = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/payments/all", {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })

      if (response.ok) {
        const data = await response.json()
        const enrichedPayments = data.map((payment) => {
          const reservation = reservations.find((res) => res.reservation_id === payment.reservation_id)
          return {
            ...payment,
            guest_name: reservation?.guest_name || "Unknown Guest",
            room_number: reservation?.room_number || "N/A",
            room_type: reservation?.room_type || "N/A",
          }
        })
        setPayments(enrichedPayments)
        calculateStats(enrichedPayments, charges)
      }
    } catch (error) {
      console.error("Error fetching payments:", error)
    }
  }

  const fetchReservations = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/reservations/get", {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })
      if (response.ok) {
        const data = await response.json()
        setReservations(data)
        return data
      }
    } catch (error) {
      console.error("Error fetching reservations:", error)
    }
    return []
  }

  const fetchCharges = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/charges/get", {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })
      if (response.ok) {
        const data = await response.json()
        setCharges(data)
        return data
      }
    } catch (error) {
      console.error("Error fetching charges:", error)
    }
    return []
  }

  const calculateStats = (paymentsData, chargesData) => {
    const totalPayments = paymentsData.length
    const totalAmount = paymentsData.reduce((sum, payment) => sum + Number.parseFloat(payment.amount || 0), 0)
    const pendingCharges = chargesData.filter((charge) => charge.status === "PENDING").length
    const paidCharges = chargesData.filter((charge) => charge.status === "PAYED").length

    setPaymentStats({
      totalPayments,
      totalAmount,
      pendingCharges,
      paidCharges,
    })
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const [reservationsData, chargesData] = await Promise.all([fetchReservations(), fetchCharges()])

        if (reservationsData) setReservations(reservationsData)
        if (chargesData) setCharges(chargesData)

        if (reservationsData && reservationsData.length > 0) {
          const paymentsResponse = await fetch("http://localhost:5000/api/payments/all", {
            headers: { Authorization: `Bearer ${getAuthToken()}` },
          })

          if (paymentsResponse.ok) {
            const paymentsData = await paymentsResponse.json()
            const enrichedPayments = paymentsData.map((payment) => {
              const reservation = reservationsData.find((res) => res.reservation_id === payment.reservation_id)
              return {
                ...payment,
                guest_name: reservation?.guest_name || "Unknown Guest",
                room_number: reservation?.room_number || "N/A",
                room_type: reservation?.room_type || "N/A",
              }
            })
            setPayments(enrichedPayments)
            calculateStats(enrichedPayments, chargesData)
          }
        }
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  // Create manual payment
  const createManualPayment = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/payments/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          ...manualPaymentForm,
          amount: Number.parseFloat(manualPaymentForm.amount),
          charge_ids: manualPaymentForm.charge_ids.map((id) => Number.parseInt(id)),
        }),
      })

      if (response.ok) {
        const [reservationsData, chargesData] = await Promise.all([fetchReservations(), fetchCharges()])

        const paymentsResponse = await fetch("http://localhost:5000/api/payments/all", {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        })

        if (paymentsResponse.ok) {
          const paymentsData = await paymentsResponse.json()
          const enrichedPayments = paymentsData.map((payment) => {
            const reservation = reservationsData.find((res) => res.reservation_id === payment.reservation_id)
            return {
              ...payment,
              guest_name: reservation?.guest_name || "Unknown Guest",
              room_number: reservation?.room_number || "N/A",
              room_type: reservation?.room_type || "N/A",
            }
          })
          setPayments(enrichedPayments)
          calculateStats(enrichedPayments, chargesData)
        }

        setShowManualPaymentModal(false)
        resetManualPaymentForm()
        showNotification("Manual payment created successfully!")
      } else {
        const errorData = await response.json()
        showNotification(errorData.error || "Error creating payment", "error")
      }
    } catch (error) {
      console.error("Error creating manual payment:", error)
      showNotification("Error creating payment", "error")
    }
  }

  const fetchPaymentSummary = async (reservationId) => {
    if (!reservationId) {
      setPaymentSummary(null)
      return
    }

    setLoadingSummary(true)
    try {
      const response = await fetch(`http://localhost:5000/api/payments/summary/${reservationId}`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })

      if (response.ok) {
        const summaryData = await response.json()
        setPaymentSummary(summaryData)
      } else {
        console.error("Error fetching payment summary")
        setPaymentSummary(null)
      }
    } catch (error) {
      console.error("Error fetching payment summary:", error)
      setPaymentSummary(null)
    } finally {
      setLoadingSummary(false)
    }
  }

  const createAutoPayment = async () => {
    // Validate amount doesn't exceed outstanding balance
    if (
      paymentSummary &&
      Number.parseFloat(autoPaymentForm.amount) > Number.parseFloat(paymentSummary.outstanding_balance)
    ) {
      showNotification(
        `Payment amount cannot exceed outstanding balance of $${paymentSummary.outstanding_balance}`,
        "error",
      )
      return
    }

    try {
      const response = await fetch("http://localhost:5000/api/payments/auto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          ...autoPaymentForm,
          amount: Number.parseFloat(autoPaymentForm.amount),
        }),
      })

      if (response.ok) {
        const [reservationsData, chargesData] = await Promise.all([fetchReservations(), fetchCharges()])

        const paymentsResponse = await fetch("http://localhost:5000/api/payments/all", {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        })

        if (paymentsResponse.ok) {
          const paymentsData = await paymentsResponse.json()
          const enrichedPayments = paymentsData.map((payment) => {
            const reservation = reservationsData.find((res) => res.reservation_id === payment.reservation_id)
            return {
              ...payment,
              guest_name: reservation?.guest_name || "Unknown Guest",
              room_number: reservation?.room_number || "N/A",
              room_type: reservation?.room_type || "N/A",
            }
          })
          setPayments(enrichedPayments)
          calculateStats(enrichedPayments, chargesData)
        }

        setShowAutoPaymentModal(false)
        resetAutoPaymentForm()
        showNotification("Auto payment created successfully!")
      } else {
        const errorData = await response.json()
        showNotification(errorData.error || "Error creating payment", "error")
      }
    } catch (error) {
      console.error("Error creating auto payment:", error)
      showNotification("Error creating payment", "error")
    }
  }

  // Delete payment
  const deletePayment = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/payments/${selectedPayment.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      })

      if (response.ok) {
        const [reservationsData, chargesData] = await Promise.all([fetchReservations(), fetchCharges()])

        const paymentsResponse = await fetch("http://localhost:5000/api/payments/all", {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        })

        if (paymentsResponse.ok) {
          const paymentsData = await paymentsResponse.json()
          const enrichedPayments = paymentsData.map((payment) => {
            const reservation = reservationsData.find((res) => res.reservation_id === payment.reservation_id)
            return {
              ...payment,
              guest_name: reservation?.guest_name || "Unknown Guest",
              room_number: reservation?.room_number || "N/A",
              room_type: reservation?.room_type || "N/A",
            }
          })
          setPayments(enrichedPayments)
          calculateStats(enrichedPayments, chargesData)
        }

        setShowDeleteModal(false)
        setSelectedPayment(null)
        showNotification("Payment deleted successfully!")
      } else {
        const errorData = await response.json()
        showNotification(errorData.error || "Error deleting payment", "error")
      }
    } catch (error) {
      console.error("Error deleting payment:", error)
      showNotification("Error deleting payment", "error")
    }
  }

  const resetManualPaymentForm = () => {
    setManualPaymentForm({
      reservation_id: "",
      charge_ids: [],
      amount: "",
      method: "Cash",
      notes: "",
    })
  }

  const resetAutoPaymentForm = () => {
    setAutoPaymentForm({
      reservation_id: "",
      amount: "",
      method: "Cash",
      notes: "",
    })
    setPaymentSummary(null)
  }

  const openManualPaymentModal = () => {
    resetManualPaymentForm()
    setShowManualPaymentModal(true)
  }

  const openAutoPaymentModal = () => {
    resetAutoPaymentForm()
    setShowAutoPaymentModal(true)
  }

  const openDeleteModal = (payment) => {
    setSelectedPayment(payment)
    setShowDeleteModal(true)
  }

  const openPaymentDetailsModal = (payment) => {
    setSelectedPayment(payment)
    setShowPaymentDetailsModal(true)
  }

  const calculateSelectedChargesTotal = () => {
    const selectedCharges = charges.filter((charge) => manualPaymentForm.charge_ids.includes(charge.id.toString()))
    return selectedCharges.reduce((total, charge) => {
      const outstandingAmount = Number.parseFloat(charge.amount) - Number.parseFloat(charge.paid_amount || 0)
      return total + outstandingAmount
    }, 0)
  }

  // Get charges for selected reservation in manual payment
  const getChargesForReservation = (reservationId) => {
    return charges.filter(
      (charge) => charge.reservation_id === Number.parseInt(reservationId) && charge.status === "PENDING",
    )
  }

  // Filter and search logic
  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.guest_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.room_number?.toString().includes(searchTerm.toLowerCase()) ||
      payment.method?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.notes?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "cash" && payment.method === "Cash") ||
      (statusFilter === "card" && payment.method === "Card") ||
      (statusFilter === "other" && !["Cash", "Card"].includes(payment.method))

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedPayments = filteredPayments.slice(startIndex, startIndex + itemsPerPage)

  const getMethodColor = (method) => {
    switch (method) {
      case "Cash":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "Card":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "Bank Transfer":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "Check":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl text-primary">Loading payments...</div>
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
          <h1 className="text-4xl font-bold text-foreground luxury-text font-['Orbitron']">Payments Management</h1>
          <p className="text-lg text-muted-foreground mt-2">Manage hotel payments and transactions</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={openManualPaymentModal}
            className="luxury-button px-6 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 flex items-center gap-2"
          >
            <CreditCard className="w-5 h-5" />
            Manual Payment
          </button>
          <button
            onClick={openAutoPaymentModal}
            className="luxury-button px-6 py-3 bg-secondary/20 hover:bg-secondary/30 border border-secondary/30 hover:border-secondary/50 text-secondary font-semibold rounded-lg transition-all duration-300 flex items-center gap-2"
          >
            <Receipt className="w-5 h-5" />
            Auto Payment
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Receipt className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Payments</p>
              <p className="text-2xl font-bold text-foreground">{paymentStats.totalPayments}</p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-400/10 rounded-xl">
              <DollarSign className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-2xl font-bold text-foreground">${paymentStats.totalAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-yellow-400/10 rounded-xl">
              <Calendar className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending Charges</p>
              <p className="text-2xl font-bold text-foreground">{paymentStats.pendingCharges}</p>
            </div>
          </div>
        </div>
        <div className="luxury-card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-400/10 rounded-xl">
              <CreditCard className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Paid Charges</p>
              <p className="text-2xl font-bold text-foreground">{paymentStats.paidCharges}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative max-w-2xl flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Search by guest name, room, method, or notes..."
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
            <option value="all">All Methods</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="other">Other</option>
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
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Payment ID</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Guest</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Room</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Amount</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Method</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Date</th>
                  <th className="text-left px-3 py-3 text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-border/50 hover:bg-accent/5">
                    <td className="px-3 py-2 text-sm text-foreground font-medium">#{payment.id}</td>
                    <td className="px-3 py-2 text-sm text-foreground">{payment.guest_name}</td>
                    <td className="px-3 py-2 text-sm text-foreground">{payment.room_number}</td>
                    <td className="px-3 py-2 text-sm text-foreground font-semibold">
                      ${Number.parseFloat(payment.amount).toFixed(2)}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium border ${getMethodColor(payment.method)}`}
                      >
                        {payment.method}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-sm text-foreground">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openPaymentDetailsModal(payment)}
                          className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(payment)}
                          className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-all"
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

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border">
            <div className="text-base text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredPayments.length)} of{" "}
              {filteredPayments.length} payments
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
          {paginatedPayments.map((payment) => (
            <div key={payment.id} className="luxury-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Payment #{payment.id}</h3>
                  <p className="text-sm text-muted-foreground">{payment.guest_name}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getMethodColor(payment.method)}`}>
                  {payment.method}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building className="w-4 h-4" />
                  <span>Room {payment.room_number}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="w-4 h-4" />
                  <span className="font-semibold text-foreground">${Number.parseFloat(payment.amount).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(payment.created_at).toLocaleDateString()}</span>
                </div>
                {payment.notes && (
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Notes:</span> {payment.notes}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openPaymentDetailsModal(payment)}
                  className="flex-1 px-3 py-2 text-sm bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-all"
                >
                  Details
                </button>
                <button
                  onClick={() => openDeleteModal(payment)}
                  className="flex-1 px-3 py-2 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manual Payment Modal */}
      {showManualPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-8 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">
                Create Manual Payment
              </h2>
              <button
                onClick={() => setShowManualPaymentModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Select Reservation</label>
                <select
                  value={manualPaymentForm.reservation_id}
                  onChange={(e) =>
                    setManualPaymentForm({ ...manualPaymentForm, reservation_id: e.target.value, charge_ids: [] })
                  }
                  className="luxury-input w-full px-6 py-4 text-lg"
                  required
                >
                  <option value="">Select a reservation...</option>
                  {reservations.map((reservation) => (
                    <option key={reservation.reservation_id} value={reservation.reservation_id}>
                      {reservation.guest_name} - Room {reservation.room_number}
                    </option>
                  ))}
                </select>
              </div>

              {manualPaymentForm.reservation_id && (
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Select Charges</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto border border-border rounded-lg p-4">
                    {getChargesForReservation(manualPaymentForm.reservation_id).map((charge) => {
                      const outstandingAmount =
                        Number.parseFloat(charge.amount) - Number.parseFloat(charge.paid_amount || 0)
                      return (
                        <label key={charge.id} className="flex items-center space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={manualPaymentForm.charge_ids.includes(charge.id.toString())}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setManualPaymentForm({
                                  ...manualPaymentForm,
                                  charge_ids: [...manualPaymentForm.charge_ids, charge.id.toString()],
                                })
                              } else {
                                setManualPaymentForm({
                                  ...manualPaymentForm,
                                  charge_ids: manualPaymentForm.charge_ids.filter((id) => id !== charge.id.toString()),
                                })
                              }
                            }}
                            className="rounded border-border"
                          />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-foreground">{charge.service_name}</div>
                            <div className="text-xs text-muted-foreground">
                              {charge.description} - Outstanding: ${outstandingAmount.toFixed(2)}
                              {charge.paid_amount > 0 && (
                                <span className="text-green-400 ml-2">
                                  (Paid: ${Number.parseFloat(charge.paid_amount).toFixed(2)})
                                </span>
                              )}
                            </div>
                          </div>
                        </label>
                      )
                    })}
                  </div>

                  {manualPaymentForm.charge_ids.length > 0 && (
                    <div className="mt-4 p-4 bg-accent/10 border border-border rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-foreground">
                          Total Outstanding for Selected Charges:
                        </span>
                        <span className="text-lg font-bold text-primary">
                          ${calculateSelectedChargesTotal().toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={manualPaymentForm.amount}
                    onChange={(e) => setManualPaymentForm({ ...manualPaymentForm, amount: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                    placeholder="0.00"
                    max={calculateSelectedChargesTotal()}
                    required
                  />
                  {manualPaymentForm.amount &&
                    Number.parseFloat(manualPaymentForm.amount) > calculateSelectedChargesTotal() && (
                      <p className="text-red-400 text-sm mt-2">
                        Amount cannot exceed total outstanding: ${calculateSelectedChargesTotal().toFixed(2)}
                      </p>
                    )}
                </div>
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Payment Method</label>
                  <select
                    value={manualPaymentForm.method}
                    onChange={(e) => setManualPaymentForm({ ...manualPaymentForm, method: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Check">Check</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-3">Notes (Optional)</label>
                <textarea
                  value={manualPaymentForm.notes}
                  onChange={(e) => setManualPaymentForm({ ...manualPaymentForm, notes: e.target.value })}
                  className="luxury-input w-full px-6 py-4 text-lg min-h-[100px]"
                  placeholder="Payment notes..."
                />
              </div>

              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setShowManualPaymentModal(false)}
                  className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={createManualPayment}
                  disabled={
                    !manualPaymentForm.reservation_id ||
                    !manualPaymentForm.amount ||
                    manualPaymentForm.charge_ids.length === 0 ||
                    Number.parseFloat(manualPaymentForm.amount) > calculateSelectedChargesTotal()
                  }
                  className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auto Payment Modal */}
      {showAutoPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-2xl">
            <div className="flex items-center justify-between p-8 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">
                Create Auto Payment (FIFO)
              </h2>
              <button
                onClick={() => setShowAutoPaymentModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Select Reservation</label>
                <select
                  value={autoPaymentForm.reservation_id}
                  onChange={(e) => {
                    setAutoPaymentForm({ ...autoPaymentForm, reservation_id: e.target.value })
                    fetchPaymentSummary(e.target.value)
                  }}
                  className="luxury-input w-full px-6 py-4 text-lg"
                  required
                >
                  <option value="">Select a reservation...</option>
                  {reservations.map((reservation) => (
                    <option key={reservation.reservation_id} value={reservation.reservation_id}>
                      {reservation.guest_name} - Room {reservation.room_number}
                    </option>
                  ))}
                </select>
              </div>

              {autoPaymentForm.reservation_id && (
                <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-foreground mb-3">Payment Summary</h3>
                  {loadingSummary ? (
                    <p className="text-muted-foreground">Loading payment summary...</p>
                  ) : paymentSummary ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Total Charges:</span>
                        <p className="text-lg font-semibold text-foreground">${paymentSummary.total_charges}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total Paid:</span>
                        <p className="text-lg font-semibold text-green-400">${paymentSummary.total_paid}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Outstanding Balance:</span>
                        <p className="text-lg font-semibold text-yellow-400">${paymentSummary.outstanding_balance}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Unable to load payment summary</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={autoPaymentForm.amount}
                    onChange={(e) => setAutoPaymentForm({ ...autoPaymentForm, amount: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                    placeholder="0.00"
                    max={paymentSummary?.outstanding_balance || undefined}
                    required
                  />
                  {paymentSummary &&
                    autoPaymentForm.amount &&
                    Number.parseFloat(autoPaymentForm.amount) >
                      Number.parseFloat(paymentSummary.outstanding_balance) && (
                      <p className="text-red-400 text-sm mt-1">
                        Amount cannot exceed outstanding balance of ${paymentSummary.outstanding_balance}
                      </p>
                    )}
                </div>
                <div>
                  <label className="block text-base font-medium text-foreground mb-3">Payment Method</label>
                  <select
                    value={autoPaymentForm.method}
                    onChange={(e) => setAutoPaymentForm({ ...autoPaymentForm, method: e.target.value })}
                    className="luxury-input w-full px-6 py-4 text-lg"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Check">Check</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-3">Notes (Optional)</label>
                <textarea
                  value={autoPaymentForm.notes}
                  onChange={(e) => setAutoPaymentForm({ ...autoPaymentForm, notes: e.target.value })}
                  className="luxury-input w-full px-6 py-4 text-lg min-h-[100px]"
                  placeholder="Payment notes..."
                />
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <p className="text-sm text-blue-400">
                  <strong>Auto Payment (FIFO):</strong> This payment will be automatically distributed to pending
                  charges in chronological order (oldest first) until the payment amount is exhausted.
                </p>
              </div>

              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setShowAutoPaymentModal(false)}
                  className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={createAutoPayment}
                  disabled={
                    !autoPaymentForm.reservation_id ||
                    !autoPaymentForm.amount ||
                    (paymentSummary &&
                      Number.parseFloat(autoPaymentForm.amount) > Number.parseFloat(paymentSummary.outstanding_balance))
                  }
                  className="luxury-button px-8 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 hover:border-primary/50 text-primary font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Auto Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-md">
            <div className="p-8">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 bg-red-500/20 rounded-full">
                <Trash2 className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-center text-foreground mb-4 luxury-text font-['Orbitron']">
                Delete Payment
              </h2>
              <p className="text-center text-muted-foreground mb-8 text-lg">
                Are you sure you want to delete payment <strong>#{selectedPayment.id}</strong>? This will restore the
                charges and cannot be undone.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={deletePayment}
                  className="flex-1 px-6 py-3 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Details Modal */}
      {showPaymentDetailsModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-2xl">
            <div className="flex items-center justify-between p-8 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Payment Details</h2>
              <button
                onClick={() => setShowPaymentDetailsModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Payment ID</label>
                  <p className="text-lg font-semibold text-foreground">#{selectedPayment.id}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Amount</label>
                  <p className="text-lg font-semibold text-foreground">
                    ${Number.parseFloat(selectedPayment.amount).toFixed(2)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Guest Name</label>
                  <p className="text-lg font-semibold text-foreground">{selectedPayment.guest_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Room Number</label>
                  <p className="text-lg font-semibold text-foreground">{selectedPayment.room_number}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Payment Method</label>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium border ${getMethodColor(selectedPayment.method)}`}
                  >
                    {selectedPayment.method}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Date</label>
                  <p className="text-lg font-semibold text-foreground">
                    {new Date(selectedPayment.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {selectedPayment.notes && (
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Notes</label>
                  <p className="text-base text-foreground bg-accent/5 p-4 rounded-lg">{selectedPayment.notes}</p>
                </div>
              )}

              {selectedPayment.applied_to && selectedPayment.applied_to.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-3">Applied to Charges</label>
                  <div className="space-y-2">
                    {selectedPayment.applied_to.map((application, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-accent/5 rounded-lg">
                        <span className="text-sm text-foreground">Charge #{application.charge_id}</span>
                        <span className="text-sm font-semibold text-foreground">${application.applied}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={() => setShowPaymentDetailsModal(false)}
                  className="px-6 py-3 border border-border text-foreground rounded-lg hover:bg-accent/10 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentsPage

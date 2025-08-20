"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, X, Filter, ChevronLeft, ChevronRight } from "lucide-react"

const ServicesPage = () => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [sortField, setSortField] = useState("name")
  const [sortDirection, setSortDirection] = useState("asc")
  const [viewMode, setViewMode] = useState("table")
  const [statusFilter, setStatusFilter] = useState("all")

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedService, setSelectedService] = useState(null)
  const [notification, setNotification] = useState({ show: false, message: "", type: "" })

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    base_price: "",
    is_active: 1,
  })

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000)
  }

  const fetchServices = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("http://localhost:5000/api/services/get", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setServices(Array.isArray(data) ? data : [])
      } else {
        console.error("Failed to fetch services")
        setServices([])
      }
    } catch (error) {
      console.error("Error fetching services:", error)
      setServices([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServices()
  }, [])

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const filteredAndSortedServices = services
    .filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && service.is_active === 1) ||
        (statusFilter === "inactive" && service.is_active === 0)
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      let aValue = a[sortField]
      let bValue = b[sortField]

      if (sortField === "base_price") {
        aValue = Number.parseFloat(aValue)
        bValue = Number.parseFloat(bValue)
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1
      return 0
    })

  const totalPages = Math.ceil(filteredAndSortedServices.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedServices = filteredAndSortedServices.slice(startIndex, startIndex + itemsPerPage)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem("token")
      const url = selectedService
        ? `http://localhost:5000/api/services/update/${selectedService.id}`
        : "http://localhost:5000/api/services/create"

      const method = selectedService ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          base_price: Number.parseFloat(formData.base_price),
        }),
      })

      if (response.ok) {
        showNotification(selectedService ? "Service updated successfully!" : "Service created successfully!")
        fetchServices()
        setShowAddModal(false)
        setShowEditModal(false)
        resetForm()
      } else {
        showNotification("Operation failed. Please try again.", "error")
      }
    } catch (error) {
      console.error("Error:", error)
      showNotification("An error occurred. Please try again.", "error")
    }
  }

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:5000/api/services/delete/${selectedService.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        showNotification("Service deleted successfully!")
        fetchServices()
        setShowDeleteModal(false)
        setSelectedService(null)
      } else {
        showNotification("Failed to delete service. Please try again.", "error")
      }
    } catch (error) {
      console.error("Error deleting service:", error)
      showNotification("An error occurred. Please try again.", "error")
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      base_price: "",
      is_active: 1,
    })
    setSelectedService(null)
  }

  const openEditModal = (service) => {
    setSelectedService(service)
    setFormData({
      name: service.name,
      description: service.description,
      base_price: service.base_price,
      is_active: service.is_active,
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (service) => {
    setSelectedService(service)
    setShowDeleteModal(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground text-xl">Loading services...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg border ${
            notification.type === "success"
              ? "bg-green-500/20 text-green-400 border-green-500/30"
              : "bg-red-500/20 text-red-400 border-red-500/30"
          } backdrop-blur-sm`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground luxury-text font-['Orbitron']">Services Management</h1>
          <p className="text-muted-foreground mt-2">Manage your service offerings and pricing</p>
        </div>
        <button
          onClick={() => {
            resetForm()
            setShowAddModal(true)
          }}
          className="luxury-button flex items-center space-x-2 px-6 py-3 bg-primary/20 hover:bg-primary/30"
        >
          <Plus className="w-5 h-5" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative max-w-lg w-full lg:max-w-2xl">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="luxury-input pl-10 w-full py-3 text-base"
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="luxury-input text-base px-4 py-3 min-w-[120px]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-base">Show:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                const newItemsPerPage = Number(e.target.value)
                setCurrentPage(1)
                setItemsPerPage(newItemsPerPage)
              }}
              className="luxury-input text-base px-4 py-3 min-w-[100px]"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-2 rounded transition-colors ${
                viewMode === "table" ? "bg-primary text-primary-foreground" : "bg-accent/20"
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode("cards")}
              className={`px-3 py-2 rounded transition-colors ${
                viewMode === "cards" ? "bg-primary text-primary-foreground" : "bg-accent/20"
              }`}
            >
              Cards
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === "table" ? (
        <div className="luxury-card overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr>
                  <th className="text-left px-3 py-2">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                    >
                      <span className="font-semibold text-sm">Name</span>
                    </button>
                  </th>
                  <th className="text-left px-3 py-2">
                    <span className="font-semibold text-foreground text-sm">Description</span>
                  </th>
                  <th className="text-left px-3 py-2">
                    <button
                      onClick={() => handleSort("base_price")}
                      className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                    >
                      <span className="font-semibold text-sm">Price</span>
                    </button>
                  </th>
                  <th className="text-left px-3 py-2">
                    <span className="font-semibold text-foreground text-sm">Status</span>
                  </th>
                  <th className="text-left px-3 py-2">
                    <span className="font-semibold text-foreground text-sm">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedServices.map((service) => (
                  <tr key={service.id} className="border-b border-border hover:bg-accent/5 transition-colors">
                    <td className="px-3 py-2 text-foreground font-medium text-sm">{service.name}</td>
                    <td className="px-3 py-2 text-muted-foreground text-sm">{service.description}</td>
                    <td className="px-3 py-2 text-primary font-semibold text-sm">
                      ${Number.parseFloat(service.base_price).toFixed(2)}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${
                          service.is_active === 1
                            ? "bg-green-500/20 text-green-400 border-green-500/30"
                            : "bg-red-500/20 text-red-400 border-red-500/30"
                        }`}
                      >
                        {service.is_active === 1 ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => openEditModal(service)}
                          className="p-1.5 hover:bg-primary/20 rounded-lg transition-colors text-primary"
                          title="Edit service"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(service)}
                          className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors text-red-500"
                          title="Delete service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-6 py-4 border-t border-border">
            <div className="text-base text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredAndSortedServices.length)} of{" "}
              {filteredAndSortedServices.length} services
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-base text-foreground px-4 py-2 bg-accent/10 rounded-lg border border-border min-w-[120px] text-center">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedServices.map((service) => (
            <div key={service.id} className="luxury-card border border-primary/20 p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-foreground">{service.name}</h3>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    service.is_active === 1
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                  }`}
                >
                  {service.is_active === 1 ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-muted-foreground mb-4">{service.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-primary">
                  ${Number.parseFloat(service.base_price).toFixed(2)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(service)}
                    className="p-2 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openDeleteModal(service)}
                    className="p-2 text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">
                {selectedService ? "Edit Service" : "Add New Service"}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setShowEditModal(false)
                  resetForm()
                }}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Service Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-3">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg h-32 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-3">Base Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.base_price}
                  onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-3">Status</label>
                <select
                  value={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: Number.parseInt(e.target.value) })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                >
                  <option value={1}>Active</option>
                  <option value={0}>Inactive</option>
                </select>
              </div>

              <div className="flex space-x-4 pt-6">
                <button type="submit" className="luxury-button flex items-center space-x-2 flex-1 py-4 text-lg">
                  <span>{selectedService ? "Update" : "Create"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false)
                    setShowEditModal(false)
                    resetForm()
                  }}
                  className="luxury-button-secondary flex-1 py-4 text-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground luxury-text font-['Orbitron']">Confirm Delete</h2>
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setSelectedService(null)
                }}
                className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-foreground">
                Are you sure you want to delete service{" "}
                <span className="font-semibold text-primary">{selectedService?.name}</span>?
              </p>
              <p className="text-muted-foreground text-sm">This action cannot be undone.</p>
            </div>
            <div className="flex space-x-3 pt-6">
              <button
                onClick={handleDelete}
                className="luxury-button bg-red-500/20 hover:bg-red-500/30 text-red-400 border-red-500/30 flex-1"
              >
                Delete
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setSelectedService(null)
                }}
                className="luxury-button-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ServicesPage

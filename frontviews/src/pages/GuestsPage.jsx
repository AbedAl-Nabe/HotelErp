"use client"

import { useState, useEffect } from "react"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Save,
  User,
  Phone,
  ImageIcon,
} from "lucide-react"

const GuestsPage = () => {
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [sortField, setSortField] = useState("name")
  const [sortDirection, setSortDirection] = useState("asc")
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    id_Photo: "",
  })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [guestToDelete, setGuestToDelete] = useState(null)
  const [notification, setNotification] = useState(null)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Get bearer token from localStorage
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token")
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    }
  }

  // Fetch guests from API
  const fetchGuests = async () => {
    try {
      setLoading(true)
      const response = await fetch("http://localhost:5000/api/guests/get", {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setGuests(data)
      } else {
        console.error("Failed to fetch guests")
      }
    } catch (error) {
      console.error("Error fetching guests:", error)
    } finally {
      setLoading(false)
    }
  }

  // Create new guest
  const createGuest = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/guests/create", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      })
      if (response.ok) {
        fetchGuests()
        setShowAddForm(false)
        setFormData({ name: "", contact: "", id_Photo: "" })
        showNotification("Guest created successfully!")
      } else {
        console.error("Failed to create guest")
        showNotification("Failed to create guest", "error")
      }
    } catch (error) {
      console.error("Error creating guest:", error)
      showNotification("Failed to create guest", "error")
    }
  }

  // Update guest
  const updateGuest = async () => {
  try {
    const response = await fetch(`http://localhost:5000/api/guests/update/${editingGuest.id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      fetchGuests(); // refresh the list
      showNotification("Guest updated successfully!");
      setShowAddForm(false);       // close the form
      setEditingGuest(null);       // clear editing state
      setFormData({ name: "", contact: "", id_Photo: "" }); // reset form
    } else {
      console.error("Failed to update guest");
      showNotification("Failed to update guest", "error");
    }
  } catch (error) {
    console.error("Error updating guest:", error);
    showNotification("Failed to update guest", "error");
  }
};

  // Delete guest
  const deleteGuest = async (id) => {
    setGuestToDelete(guests.find((guest) => guest.id === id))
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (guestToDelete) {
      try {
        const response = await fetch(`http://localhost:5000/api/guests/delete/${guestToDelete.id}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
        })
        if (response.ok) {
          fetchGuests()
          showNotification("Guest deleted successfully!")
        } else {
          console.error("Failed to delete guest")
          showNotification("Failed to delete guest", "error")
        }
      } catch (error) {
        console.error("Error deleting guest:", error)
        showNotification("Error deleting guest", "error")
      } finally {
        setShowDeleteModal(false)
        setGuestToDelete(null)
      }
    }
  }

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingGuest) {
      updateGuest()
    } else {
      createGuest()
    }
  }

  // Handle edit
  const handleEdit = (guest) => {
    setEditingGuest(guest)
    setFormData({
      name: guest.name,
      contact: guest.contact,
      id_Photo: guest.id_Photo,
    })
    setShowAddForm(true)
  }

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  // Filter and sort guests
  const filteredAndSortedGuests = guests
    .filter(
      (guest) =>
        guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.contact.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      const aValue = a[sortField]
      const bValue = b[sortField]
      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedGuests.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedGuests = filteredAndSortedGuests.slice(startIndex, startIndex + itemsPerPage)

  useEffect(() => {
    fetchGuests()
  }, [])

  const getSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />
    return sortDirection === "asc" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
  }

  const showNotification = (message, type = "success") => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  return (
    <div className="space-y-6">
      {notification && (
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
          <h1 className="text-3xl font-bold text-foreground luxury-text font-['Orbitron']">Guests Management</h1>
          <p className="text-muted-foreground mt-2">Manage your hotel guests and their information</p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(true)
            setEditingGuest(null)
            setFormData({ name: "", contact: "", id_Photo: "" })
          }}
          className="luxury-button flex items-center space-x-2 px-6 py-3 bg-primary/20 hover:bg-primary/30"
        >
          <Plus className="w-5 h-5" />
          <span>Add Guest</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative max-w-lg w-full lg:max-w-2xl">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search guests..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="luxury-input pl-10 w-full py-3 text-base"
          />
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
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">
                {editingGuest ? "Edit Guest" : "Add New Guest"}
              </h2>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setEditingGuest(null)
                  setFormData({ name: "", contact: "", id_Photo: "" })
                }}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">
                  <User className="w-5 h-5 inline mr-2" />
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">
                  <Phone className="w-5 h-5 inline mr-2" />
                  Contact
                </label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">
                  <ImageIcon className="w-5 h-5 inline mr-2" />
                  ID Photo
                </label>
                <input
                  type="text"
                  value={formData.id_Photo}
                  onChange={(e) => setFormData({ ...formData, id_Photo: e.target.value })}
                  className="luxury-input w-full px-5 py-4 text-lg"
                  placeholder="Photo filename"
                />
              </div>
              <div className="flex space-x-4 pt-6">
                <button type="submit" className="luxury-button flex items-center space-x-2 flex-1 py-4 text-lg">
                  <Save className="w-5 h-5" />
                  <span>{editingGuest ? "Update" : "Create"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingGuest(null)
                    setFormData({ name: "", contact: "", id_Photo: "" })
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
                Are you sure you want to delete guest{" "}
                <span className="font-semibold text-primary">{guestToDelete?.name}</span>?
              </p>
              <p className="text-muted-foreground text-sm">This action cannot be undone.</p>
            </div>
            <div className="flex space-x-3 pt-6">
              <button
                onClick={confirmDelete}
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

      {/* Table */}
      <div className="luxury-card overflow-hidden border border-border">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border">
                  <tr>
                    <th className="text-left px-3 py-2">
                      <button
                        onClick={() => handleSort("id")}
                        className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                      >
                        <span className="font-semibold text-sm">ID</span>
                        {getSortIcon("id")}
                      </button>
                    </th>
                    <th className="text-left px-3 py-2">
                      <button
                        onClick={() => handleSort("name")}
                        className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                      >
                        <span className="font-semibold text-sm">Name</span>
                        {getSortIcon("name")}
                      </button>
                    </th>
                    <th className="text-left px-3 py-2">
                      <button
                        onClick={() => handleSort("contact")}
                        className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                      >
                        <span className="font-semibold text-sm">Contact</span>
                        {getSortIcon("contact")}
                      </button>
                    </th>
                    <th className="text-left px-3 py-2">
                      <span className="font-semibold text-foreground text-sm">ID Photo</span>
                    </th>
                    <th className="text-left px-3 py-2">
                      <button
                        onClick={() => handleSort("created_at")}
                        className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                      >
                        <span className="font-semibold text-sm">Created At</span>
                        {getSortIcon("created_at")}
                      </button>
                    </th>
                    <th className="text-left px-3 py-2">
                      <span className="font-semibold text-foreground text-sm">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedGuests.map((guest) => (
                    <tr key={guest.id} className="border-b border-border hover:bg-accent/5 transition-colors">
                      <td className="px-3 py-2 text-foreground font-mono text-sm">{guest.id}</td>
                      <td className="px-3 py-2 text-foreground font-medium text-sm">{guest.name}</td>
                      <td className="px-3 py-2 text-foreground text-sm">{guest.contact}</td>
                      <td className="px-3 py-2 text-muted-foreground text-sm">{guest.id_Photo}</td>
                      <td className="px-3 py-2 text-muted-foreground text-sm">
                        {new Date(guest.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => handleEdit(guest)}
                            className="p-1.5 hover:bg-primary/20 rounded-lg transition-colors text-primary"
                            title="Edit guest"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteGuest(guest.id)}
                            className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors text-red-500"
                            title="Delete guest"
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
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredAndSortedGuests.length)} of{" "}
                {filteredAndSortedGuests.length} guests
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
          </>
        )}
      </div>
    </div>
  )
}

export default GuestsPage

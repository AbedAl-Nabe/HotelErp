"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Trash2, Shield, Users, Settings } from "lucide-react"

const UserActionsPage = () => {
  const [userActions, setUserActions] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [pageFilter, setPageFilter] = useState("all")
  const [actionFilter, setActionFilter] = useState("all")
  const [viewMode, setViewMode] = useState("table")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedAction, setSelectedAction] = useState(null)
  const [notification, setNotification] = useState({ show: false, message: "", type: "" })
  const [currentUser, setCurrentUser] = useState(null)

  // Add Action Modal States
  const [selectedUserId, setSelectedUserId] = useState("")
  const [availableActions, setAvailableActions] = useState([])
  const [selectedActions, setSelectedActions] = useState([])
  const [loadingAvailableActions, setLoadingAvailableActions] = useState(false)

  const getAuthToken = () => localStorage.getItem("token")

  // Check if current user is admin
  const checkAdminRole = () => {
    try {
      const storedUser = localStorage.getItem("user")
      if (!storedUser) return false

      const user = JSON.parse(storedUser)
      return user.role === "admin"
    } catch (err) {
      console.error("Failed to parse user info:", err)
      return false
    }
  }

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000)
  }

  // Fetch all user actions
  const fetchUserActions = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/user-actions", {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
      })
      if (response.ok) {
        const data = await response.json()
        setUserActions(data)
      } else {
        showNotification("Failed to fetch user actions", "error")
      }
    } catch (error) {
      console.error("Error fetching user actions:", error)
      showNotification("Failed to fetch user actions", "error")
    }
  }

  // Fetch users (only receptionists for assignment)
  const fetchUsers = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/users/", {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
      })
      if (response.ok) {
        const data = await response.json()
        // Filter only receptionists for action assignment
        const receptionists = data.filter((user) => user.role === "receptionist")
        setUsers(receptionists)
      } else {
        showNotification("Failed to fetch users", "error")
      }
    } catch (error) {
      console.error("Error fetching users:", error)
      showNotification("Failed to fetch users", "error")
    }
  }

  // Fetch available actions for selected user
  const fetchAvailableActions = async (userId) => {
    if (!userId) return

    setLoadingAvailableActions(true)
    try {
      const response = await fetch(`http://localhost:5000/api/user-actions/user/${userId}/available`, {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
      })
      if (response.ok) {
        const data = await response.json()
        setAvailableActions(data)
      } else {
        showNotification("Failed to fetch available actions", "error")
      }
    } catch (error) {
      console.error("Error fetching available actions:", error)
      showNotification("Failed to fetch available actions", "error")
    } finally {
      setLoadingAvailableActions(false)
    }
  }

  // Create user actions
  const createUserActions = async () => {
    if (!selectedUserId || selectedActions.length === 0) {
      showNotification("Please select a user and at least one action", "error")
      return
    }

    try {
      // Create multiple actions
      const promises = selectedActions.map((action) =>
        fetch("http://localhost:5000/api/user-actions/", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: Number.parseInt(selectedUserId),
            page: action.page,
            action: action.action,
          }),
        }),
      )

      const responses = await Promise.all(promises)
      const allSuccessful = responses.every((response) => response.ok)

      if (allSuccessful) {
        showNotification(`Successfully assigned ${selectedActions.length} actions`)
        setShowAddModal(false)
        resetAddModal()
        fetchUserActions()
      } else {
        showNotification("Some actions failed to assign", "error")
      }
    } catch (error) {
      console.error("Error creating user actions:", error)
      showNotification("Failed to assign actions", "error")
    }
  }

  // Delete user action
  const deleteUserAction = async () => {
    if (!selectedAction) return

    try {
      const response = await fetch(`http://localhost:5000/api/user-actions/${selectedAction.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
      })
      if (response.ok) {
        showNotification("User action deleted successfully")
        setShowDeleteModal(false)
        setSelectedAction(null)
        fetchUserActions()
      } else {
        showNotification("Failed to delete user action", "error")
      }
    } catch (error) {
      console.error("Error deleting user action:", error)
      showNotification("Failed to delete user action", "error")
    }
  }

  const resetAddModal = () => {
    setSelectedUserId("")
    setAvailableActions([])
    setSelectedActions([])
  }

  const openAddModal = () => {
    resetAddModal()
    setShowAddModal(true)
  }

  const openDeleteModal = (action) => {
    setSelectedAction(action)
    setShowDeleteModal(true)
  }

  const handleUserSelection = (userId) => {
    setSelectedUserId(userId)
    setSelectedActions([])
    if (userId) {
      fetchAvailableActions(userId)
    } else {
      setAvailableActions([])
    }
  }

  const toggleActionSelection = (action) => {
    const actionKey = `${action.page}-${action.action}`
    const isSelected = selectedActions.some((a) => `${a.page}-${a.action}` === actionKey)

    if (isSelected) {
      setSelectedActions(selectedActions.filter((a) => `${a.page}-${a.action}` !== actionKey))
    } else {
      setSelectedActions([...selectedActions, action])
    }
  }

  const getUsernameById = (userId) => {
    const user = users.find((u) => u.id === userId)
    return user ? user.username : `User ${userId}`
  }

  useEffect(() => {
    // Check admin role on component mount
    if (!checkAdminRole()) {
      showNotification("Access denied. Admin role required.", "error")
      return
    }

    const fetchData = async () => {
      setLoading(true)
      await Promise.all([fetchUserActions(), fetchUsers()])
      setLoading(false)
    }

    fetchData()
  }, [])

  // Filter and pagination logic
  const filteredActions = userActions.filter((action) => {
    const matchesSearch =
      action.page.toLowerCase().includes(searchTerm.toLowerCase()) ||
      action.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getUsernameById(action.user_id).toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPage = pageFilter === "all" || action.page === pageFilter
    const matchesAction = actionFilter === "all" || action.action === actionFilter

    return matchesSearch && matchesPage && matchesAction
  })

  const totalPages = Math.ceil(filteredActions.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedActions = filteredActions.slice(startIndex, startIndex + itemsPerPage)

  // Get unique pages and actions for filters
  const uniquePages = [...new Set(userActions.map((action) => action.page))]
  const uniqueActions = [...new Set(userActions.map((action) => action.action))]

  if (!checkAdminRole()) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Shield className="w-16 h-16 text-red-400 mx-auto" />
            <div className="text-xl text-red-400">Access Denied</div>
            <div className="text-muted-foreground">You need admin privileges to access this page</div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-xl text-muted-foreground">Loading user actions...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            notification.type === "error" ? "bg-red-500" : "bg-green-500"
          } text-white`}
        >
          {notification.message}
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold luxury-text font-['Orbitron'] mb-2">User Actions</h1>
            <p className="text-lg text-muted-foreground">Manage user permissions and actions</p>
          </div>
          <button
            onClick={openAddModal}
            className="luxury-button flex items-center gap-2 px-6 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/50"
          >
            <Plus className="w-5 h-5" />
            Assign Actions
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="luxury-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Actions</p>
                <p className="text-3xl font-bold luxury-text">{userActions.length}</p>
              </div>
              <Settings className="w-8 h-8 text-primary" />
            </div>
          </div>
          <div className="luxury-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-3xl font-bold luxury-text">{users.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <div className="luxury-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Unique Pages</p>
                <p className="text-3xl font-bold luxury-text">{uniquePages.length}</p>
              </div>
              <Shield className="w-8 h-8 text-green-400" />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Search actions, pages, or users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="luxury-input w-full pl-12 pr-4 py-3 text-lg"
            />
          </div>
          <div className="flex gap-4 items-center">
            <select
              value={pageFilter}
              onChange={(e) => setPageFilter(e.target.value)}
              className="luxury-input px-4 py-3 text-base min-w-[140px]"
            >
              <option value="all">All Pages</option>
              {uniquePages.map((page) => (
                <option key={page} value={page}>
                  {page}
                </option>
              ))}
            </select>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="luxury-input px-4 py-3 text-base min-w-[120px]"
            >
              <option value="all">All Actions</option>
              {uniqueActions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setCurrentPage(1)
                setItemsPerPage(Number(e.target.value))
              }}
              className="luxury-input px-4 py-3 text-base min-w-[80px]"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("table")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              viewMode === "table"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode("cards")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              viewMode === "cards"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Cards
          </button>
        </div>

        {/* Content */}
        {viewMode === "table" ? (
          <div className="luxury-card border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">ID</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">User</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Page</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Action</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Created At</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedActions.map((action) => (
                    <tr key={action.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="px-3 py-2 text-sm">{action.id}</td>
                      <td className="px-3 py-2 text-sm font-medium">{getUsernameById(action.user_id)}</td>
                      <td className="px-3 py-2 text-sm">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                          {action.page}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            action.action === "view"
                              ? "bg-green-500/20 text-green-400 border border-green-500/30"
                              : action.action === "add"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : action.action === "update"
                                  ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                  : action.action === "delete"
                                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                    : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                          }`}
                        >
                          {action.action}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-sm text-muted-foreground">
                        {new Date(action.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => openDeleteModal(action)}
                          className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          title="Delete Action"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <div className="text-base text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredActions.length)} of{" "}
                {filteredActions.length} actions
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="luxury-button px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm bg-primary/20 border border-primary/30 rounded-lg">
                  {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="luxury-button px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedActions.map((action) => (
              <div key={action.id} className="luxury-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-foreground">{getUsernameById(action.user_id)}</h3>
                  <button
                    onClick={() => openDeleteModal(action)}
                    className="p-2 text-red-400 hover:text-red-300 transition-colors"
                    title="Delete Action"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">Page:</span>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      {action.page}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">Action:</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        action.action === "view"
                          ? "bg-green-500/20 text-green-400 border border-green-500/30"
                          : action.action === "add"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                            : action.action === "update"
                              ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                              : action.action === "delete"
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                      }`}
                    >
                      {action.action}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>
                    <span className="font-medium">ID:</span> {action.id}
                  </p>
                  <p>
                    <span className="font-medium">Created:</span> {new Date(action.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Actions Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-2xl p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold luxury-text font-['Orbitron']">Assign Actions to User</h2>

            {/* Step 1: Select User */}
            <div className="space-y-4">
              <label className="block text-base font-medium text-foreground">Select User (Receptionist)</label>
              <select
                value={selectedUserId}
                onChange={(e) => handleUserSelection(e.target.value)}
                className="luxury-input w-full px-4 py-3 text-lg"
              >
                <option value="">Choose a user...</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.username} (ID: {user.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Select Actions */}
            {selectedUserId && (
              <div className="space-y-4">
                <label className="block text-base font-medium text-foreground">
                  Available Actions {loadingAvailableActions && "(Loading...)"}
                </label>

                {loadingAvailableActions ? (
                  <div className="text-center py-8 text-muted-foreground">Loading available actions...</div>
                ) : (
                  <div className="max-h-60 overflow-y-auto space-y-2 border border-border rounded-lg p-4">
                    {availableActions.length === 0 ? (
                      <div className="text-center py-4 text-muted-foreground">No available actions for this user</div>
                    ) : (
                      availableActions.map((action, index) => {
                        const actionKey = `${action.page}-${action.action}`
                        const isSelected = selectedActions.some((a) => `${a.page}-${a.action}` === actionKey)

                        return (
                          <label
                            key={index}
                            className="flex items-center gap-3 p-2 hover:bg-muted/30 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleActionSelection(action)}
                              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary"
                            />
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 rounded text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                {action.page}
                              </span>
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${
                                  action.action === "view"
                                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                    : action.action === "add"
                                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                      : action.action === "update"
                                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                        : action.action === "delete"
                                          ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                          : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                                }`}
                              >
                                {action.action}
                              </span>
                            </div>
                          </label>
                        )
                      })
                    )}
                  </div>
                )}

                {selectedActions.length > 0 && (
                  <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                    <p className="text-sm font-medium text-foreground mb-2">
                      Selected Actions ({selectedActions.length}):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedActions.map((action, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 rounded text-xs bg-primary/20 text-primary border border-primary/30"
                        >
                          {action.page} - {action.action}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  resetAddModal()
                }}
                className="luxury-button flex-1 py-3 text-lg bg-muted hover:bg-muted/80 text-muted-foreground"
              >
                Cancel
              </button>
              <button
                onClick={createUserActions}
                disabled={!selectedUserId || selectedActions.length === 0}
                className="luxury-button flex-1 py-3 text-lg bg-primary/20 hover:bg-primary/30 border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Assign Actions ({selectedActions.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-md p-8 space-y-6">
            <h2 className="text-2xl font-bold luxury-text font-['Orbitron']">Delete User Action</h2>
            <p className="text-muted-foreground">Are you sure you want to delete this action?</p>
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm">
                <span className="font-medium">User:</span> {getUsernameById(selectedAction.user_id)}
              </p>
              <p className="text-sm">
                <span className="font-medium">Page:</span> {selectedAction.page}
              </p>
              <p className="text-sm">
                <span className="font-medium">Action:</span> {selectedAction.action}
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setSelectedAction(null)
                }}
                className="luxury-button flex-1 py-3 text-lg bg-muted hover:bg-muted/80 text-muted-foreground"
              >
                Cancel
              </button>
              <button
                onClick={deleteUserAction}
                className="luxury-button flex-1 py-3 text-lg bg-red-500/20 hover:bg-red-500/30 border-red-500/50"
              >
                Delete Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserActionsPage

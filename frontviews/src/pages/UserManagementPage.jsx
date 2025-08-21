"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Key, Eye, EyeOff } from "lucide-react"

const UserManagementPage = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [viewMode, setViewMode] = useState("table")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [notification, setNotification] = useState({ show: false, message: "", type: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    role: "receptionist",
  })

  const [editUser, setEditUser] = useState({
    username: "",
    role: "",
  })

  const [passwordData, setPasswordData] = useState({
    password: "",
  })

  const getAuthToken = () => localStorage.getItem("token")

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000)
  }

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
        setUsers(data)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
      showNotification("Failed to fetch users", "error")
    } finally {
      setLoading(false)
    }
  }

  const createUser = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      })
      if (response.ok) {
        showNotification("User created successfully")
        setShowAddModal(false)
        setNewUser({ username: "", password: "", role: "receptionist" })
        fetchUsers()
      } else {
        showNotification("Failed to create user", "error")
      }
    } catch (error) {
      console.error("Error creating user:", error)
      showNotification("Failed to create user", "error")
    }
  }

  const updateUser = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${selectedUser.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editUser),
      })
      if (response.ok) {
        showNotification("User updated successfully")
        setShowEditModal(false)
        fetchUsers()
      } else {
        showNotification("Failed to update user", "error")
      }
    } catch (error) {
      console.error("Error updating user:", error)
      showNotification("Failed to update user", "error")
    }
  }

  const updatePassword = async (user) => {
    if (!user) return // safety check
    try {
      const response = await fetch(`http://localhost:5000/api/users/${user.id}/password`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(passwordData),
      })
      if (response.ok) {
        showNotification("Password updated successfully")
        setShowPasswordModal(false)
        setPasswordData({ password: "" })
      } else {
        showNotification("Failed to update password", "error")
      }
    } catch (error) {
      console.error("Error updating password:", error)
      showNotification("Failed to update password", "error")
    }
  }

  const openAddModal = () => {
    setSelectedUser(null)
    setEditUser({ username: "", role: "" })
    setPasswordData({ password: "" })
    setShowPassword(false)
    setShowNewPassword(false)

    // Set fresh new user data
    setNewUser({
      username: "",
      password: "",
      role: "receptionist",
    })
    setShowAddModal(true)
  }

  const openEditModal = (user) => {
    setNewUser({ username: "", password: "", role: "receptionist" })
    setPasswordData({ password: "" })
    setShowPassword(false)
    setShowNewPassword(false)

    setSelectedUser(user)
    setEditUser({
      username: user.username,
      role: user.role,
    })
    setShowEditModal(true)
  }

  const openPasswordModal = (user) => {
    console.log("[v0] Opening password modal for user:", user)
    setNewUser({ username: "", password: "", role: "receptionist" })
    setEditUser({ username: "", role: "" })
    setShowNewPassword(false)

    // Clear password modal state completely
    setPasswordData({ password: "" })
    setShowPassword(false)

    // Set the selected user and show modal
    setSelectedUser({ ...user })
    setShowPasswordModal(true)
  }

  const openDeleteModal = (user) => {
    setSelectedUser(user)
    setShowDeleteModal(true)
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    return matchesSearch && matchesRole
  })

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-xl text-muted-foreground">Loading users...</div>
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
            <h1 className="text-4xl font-bold luxury-text font-['Orbitron'] mb-2">User Management</h1>
            <p className="text-lg text-muted-foreground">Manage system users and their roles</p>
          </div>
          <button
            onClick={openAddModal}
            className="luxury-button flex items-center gap-2 px-6 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/50"
          >
            <Plus className="w-5 h-5" />
            Add User
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="luxury-input w-full pl-12 pr-4 py-3 text-lg"
            />
          </div>
          <div className="flex gap-4 items-center">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="luxury-input px-4 py-3 text-base min-w-[140px]"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="receptionist">Receptionist</option>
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
            Card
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
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Username</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Role</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Created At</th>
                    <th className="text-left px-3 py-3 font-semibold text-foreground text-base">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => (
                    <tr key={user.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="px-3 py-2 text-sm">{user.id}</td>
                      <td className="px-3 py-2 text-sm font-medium">{user.username}</td>
                      <td className="px-3 py-2 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.role === "admin"
                              ? "bg-red-500/20 text-red-400 border border-red-500/30"
                              : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditModal(user)}
                            className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                            title="Edit User"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openPasswordModal(user)}
                            className="p-1 text-yellow-400 hover:text-yellow-300 transition-colors"
                            title="Change Password"
                          >
                            <Key className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <div className="text-base text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredUsers.length)} of{" "}
                {filteredUsers.length} users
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
            {paginatedUsers.map((user) => (
              <div key={user.id} className="luxury-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-foreground">{user.username}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      user.role === "admin"
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <span className="font-medium">ID:</span> {user.id}
                  </p>
                  <p>
                    <span className="font-medium">Created:</span> {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 pt-4">
                  <button
                    onClick={() => openEditModal(user)}
                    className="luxury-button flex-1 flex items-center justify-center gap-2 py-2 text-sm bg-blue-500/20 hover:bg-blue-500/30 border-blue-500/50"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => openPasswordModal(user)}
                    className="luxury-button flex-1 flex items-center justify-center gap-2 py-2 text-sm bg-yellow-500/20 hover:bg-yellow-500/30 border-yellow-500/50"
                  >
                    <Key className="w-4 h-4" />
                    Password
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-md p-8 space-y-6">
            <h2 className="text-2xl font-bold luxury-text font-['Orbitron']">Add New User</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Username</label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="luxury-input w-full px-4 py-3 text-lg"
                  placeholder="Enter username"
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="luxury-input w-full px-4 py-3 text-lg pr-12"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="luxury-input w-full px-4 py-3 text-lg"
                >
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setNewUser({ username: "", password: "", role: "receptionist" })
                  setShowNewPassword(false)
                  setSelectedUser(null)
                }}
                className="luxury-button flex-1 py-3 text-lg bg-muted hover:bg-muted/80 text-muted-foreground"
              >
                Cancel
              </button>
              <button
                onClick={createUser}
                className="luxury-button flex-1 py-3 text-lg bg-primary/20 hover:bg-primary/30 border-primary/50"
              >
                Add User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-md p-8 space-y-6">
            <h2 className="text-2xl font-bold luxury-text font-['Orbitron']">Edit User</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Username</label>
                <input
                  type="text"
                  value={editUser.username}
                  onChange={(e) => setEditUser({ ...editUser, username: e.target.value })}
                  className="luxury-input w-full px-4 py-3 text-lg"
                  placeholder="Enter username"
                />
              </div>
              <div>
                <label className="block text-base font-medium text-foreground mb-3">Role</label>
                <select
                  value={editUser.role}
                  onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                  className="luxury-input w-full px-4 py-3 text-lg"
                >
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setEditUser({ username: "", role: "" })
                  setSelectedUser(null)
                }}
                className="luxury-button flex-1 py-3 text-lg bg-muted hover:bg-muted/80 text-muted-foreground"
              >
                Cancel
              </button>
              <button
                onClick={updateUser}
                className="luxury-button flex-1 py-3 text-lg bg-primary/20 hover:bg-primary/30 border-primary/50"
              >
                Update User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="luxury-card w-full max-w-md p-8 space-y-6">
            {/* Modal Title */}
            <h2 className="text-2xl font-bold luxury-text font-['Orbitron']">Change Password</h2>

            {/* User Info */}
            <p className="text-muted-foreground">
              Changing password for: <span className="font-medium text-foreground">{selectedUser.username}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              User ID: {selectedUser.id} | Role: {selectedUser.role}
            </p>

            {/* Password Input */}
            <div className="space-y-6">
              <div>
                <label className="block text-base font-medium text-foreground mb-3">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordData.password}
                    onChange={(e) => {
                      console.log("[v0] Password input changed:", e.target.value)
                      setPasswordData({ password: e.target.value })
                    }}
                    className="luxury-input w-full px-4 py-3 text-lg pr-12"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => {
                  console.log("[v0] Closing password modal")
                  setShowPasswordModal(false)
                  setPasswordData({ password: "" })
                  setShowPassword(false)
                  setSelectedUser(null)
                }}
                className="luxury-button flex-1 py-3 text-lg bg-muted hover:bg-muted/80 text-muted-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  console.log("[v0] Updating password for user:", selectedUser)
                  updatePassword(selectedUser)
                }}
                className="luxury-button flex-1 py-3 text-lg bg-yellow-500/20 hover:bg-yellow-500/30 border-yellow-500/50"
                disabled={!passwordData.password}
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserManagementPage

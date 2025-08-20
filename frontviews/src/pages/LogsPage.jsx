"use client"

import { useState, useEffect } from "react"
import { logsService } from "../services/logsService"
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, X, Eye } from "lucide-react"
import "../styles/futuristic.css"

const LogsPage = () => {
  const [logs, setLogs] = useState([])
  const [filteredLogs, setFilteredLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState("created_at")
  const [sortDirection, setSortDirection] = useState("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedLog, setSelectedLog] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchLogs()
  }, [])

  useEffect(() => {
    filterAndSortLogs()
  }, [logs, searchTerm, sortField, sortDirection])

  const fetchLogs = async () => {
    try {
      setLoading(true)
      const data = await logsService.getLogs()
      setLogs(data)
      setError("")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortLogs = () => {
    const filtered = logs.filter(
      (log) =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.ip_address.includes(searchTerm),
    )

    filtered.sort((a, b) => {
      let aValue = a[sortField]
      let bValue = b[sortField]

      if (sortField === "created_at") {
        aValue = new Date(aValue)
        bValue = new Date(bValue)
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredLogs(filtered)
  }

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString()
  }

  const getActionBadgeClass = (action) => {
    switch (action) {
      case "login":
      case "register":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "create":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "update":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "delete":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const formatDescription = (description) => {
    // Replace technical terms with user-friendly versions
    return description
      .replace(/email:/g, "Email:")
      .replace(/role:/g, "Role:")
      .replace(/ID:/g, "ID:")
      .replace(/Name:/g, "Name:")
      .replace(/Contact:/g, "Contact:")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const openDescriptionModal = (log) => {
    setSelectedLog(log)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedLog(null)
  }

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentLogs = filteredLogs.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (items) => {
    setItemsPerPage(items)
    setCurrentPage(1)
  }

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const getSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />
    return sortDirection === "asc" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="luxury-card p-8 text-center">
          <p className="text-red-400 text-xl font-semibold mb-6">{error}</p>
          <button onClick={fetchLogs} className="luxury-button">
            Retry Loading
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground luxury-text font-['Orbitron']">System Logs</h1>
          <p className="text-muted-foreground mt-2">Monitor all system activities and user actions</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative max-w-lg w-full lg:max-w-2xl">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search logs by action, description, or IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="luxury-input pl-10 w-full py-3 text-base"
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-base">Show:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
              className="luxury-input text-base px-4 py-3 min-w-[100px]"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      <div className="luxury-card overflow-hidden border border-border">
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
                    onClick={() => handleSort("user_id")}
                    className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-semibold text-sm">User ID</span>
                    {getSortIcon("user_id")}
                  </button>
                </th>
                <th className="text-left px-3 py-2">
                  <button
                    onClick={() => handleSort("action")}
                    className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-semibold text-sm">Action</span>
                    {getSortIcon("action")}
                  </button>
                </th>
                <th className="text-left px-3 py-2">
                  <span className="font-semibold text-foreground text-sm">Description</span>
                </th>
                <th className="text-left px-3 py-2">
                  <button
                    onClick={() => handleSort("ip_address")}
                    className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-semibold text-sm">IP Address</span>
                    {getSortIcon("ip_address")}
                  </button>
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
              {currentLogs.map((log) => (
                <tr key={log.id} className="border-b border-border hover:bg-accent/5 transition-colors">
                  <td className="px-3 py-2 text-foreground font-mono text-sm">#{log.id}</td>
                  <td className="px-3 py-2 text-foreground text-sm">{log.user_id}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${getActionBadgeClass(log.action)}`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground text-sm max-w-xs">
                    <div className="truncate" title={formatDescription(log.description)}>
                      {formatDescription(log.description)}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-primary font-mono text-sm">{log.ip_address}</td>
                  <td className="px-3 py-2 text-muted-foreground text-sm">{formatDate(log.created_at)}</td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => openDescriptionModal(log)}
                      className="p-1.5 hover:bg-primary/20 rounded-lg transition-colors text-primary"
                      title="View full description"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {currentLogs.length === 0 && filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No logs found matching your search criteria.</p>
            <p className="text-muted-foreground text-sm mt-2">Try adjusting your search terms or filters.</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border">
            <div className="text-base text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} logs
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-base text-foreground px-4 py-2 bg-accent/10 rounded-lg border border-border min-w-[120px] text-center">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-3 hover:bg-accent/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && selectedLog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="luxury-card w-full max-w-3xl mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground luxury-text font-['Orbitron']">Log Details</h2>
              <button onClick={closeModal} className="p-3 hover:bg-accent/20 rounded-lg transition-colors">
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-foreground mb-2">Log ID</label>
                  <p className="text-foreground font-mono text-lg">#{selectedLog.id}</p>
                </div>
                <div>
                  <label className="block text-base font-medium text-foreground mb-2">User ID</label>
                  <p className="text-muted-foreground text-lg">{selectedLog.user_id}</p>
                </div>
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-2">Action</label>
                <span
                  className={`inline-flex px-4 py-2 text-base font-medium rounded-full border ${getActionBadgeClass(selectedLog.action)}`}
                >
                  {selectedLog.action}
                </span>
              </div>

              <div>
                <label className="block text-base font-medium text-foreground mb-2">Description</label>
                <div className="p-4 bg-accent/10 rounded-lg border border-border">
                  <p className="text-foreground whitespace-pre-wrap text-base leading-relaxed">
                    {formatDescription(selectedLog.description)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-foreground mb-2">IP Address</label>
                  <p className="text-primary font-mono text-lg">{selectedLog.ip_address}</p>
                </div>
                <div>
                  <label className="block text-base font-medium text-foreground mb-2">Created At</label>
                  <p className="text-muted-foreground text-lg">{formatDate(selectedLog.created_at)}</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <button onClick={closeModal} className="luxury-button-secondary px-6 py-3">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LogsPage

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import adminSupportService, {
  normalizeTicket,
  toStatusValue,
  toPriorityValue,
} from "../services/Admin/adminSupportService";
import adminUserService from "../services/Admin/adminUserService";
import {
  FiInbox,
  FiAlertCircle,
  FiClock,
  FiCheckCircle,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";

const AdminSupportContext = createContext(null);

export function AdminSupportProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success'|'error', message }

  const [tab, setTab] = useState("All Queries");
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const [filters, setFilters] = useState({
    keyword: "",
    status: "All Statuses",
    category: "All Categories",
    priority: "All Priorities",
  });

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback(null);
    }, 4500);
  };

  /**
   * 1. LOAD TICKETS VIA API
   * Endpoint: GET /api/admin/support/tickets
   * Uses .then(), .catch(), .finally()
   */
  const fetchTickets = useCallback(() => {
    setLoading(true);
    const serviceParams = {
      status: filters.status === "All Statuses" ? "ALL" : filters.status,
      priority: filters.priority === "All Priorities" ? "ALL" : filters.priority,
    };

    adminSupportService
      .getTickets(serviceParams)
      .then((data) => {
        const sorted = (Array.isArray(data) ? data : []).sort((a, b) => {
          const timeA = new Date(a.createdAt || a.updatedAt || 0).getTime();
          const timeB = new Date(b.createdAt || b.updatedAt || 0).getTime();
          if (!isNaN(timeA) && !isNaN(timeB) && timeB !== timeA) {
            return timeB - timeA;
          }
          return String(b.ticketNumber || b.id || "").localeCompare(
            String(a.ticketNumber || a.id || ""),
            undefined,
            { numeric: true }
          );
        });
        setTickets(sorted);
      })
      .catch((err) => {
        console.error("Error fetching admin support tickets:", err);
        showFeedback("error", err?.message || "Failed to load support tickets");
        setTickets([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [filters.status, filters.priority]);

  /**
   * 2. LOAD STAFF USERS FOR ASSIGNMENT DROPDOWN
   * Endpoint: GET /api/admin/users
   * Uses .then(), .catch(), .finally()
   */
  const loadStaffUsers = useCallback(() => {
    adminUserService
      .getUsers()
      .then((res) => {
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setStaffUsers(list);
      })
      .catch((err) => {
        console.warn("Could not load staff users for assignment:", err?.message);
      });
  }, []);

  useEffect(() => {
    fetchTickets();
    loadStaffUsers();
  }, [fetchTickets, loadStaffUsers]);

  const setFilter = (key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const resetFilters = () => {
    setFilters({
      keyword: "",
      status: "All Statuses",
      category: "All Categories",
      priority: "All Priorities",
    });
    setTab("All Queries");
  };

  // Tab count metrics
  const tabCounts = useMemo(() => {
    const counts = {
      "All Queries": tickets.length,
      Open: 0,
      "In Progress": 0,
      Resolved: 0,
      Closed: 0,
    };

    tickets.forEach((t) => {
      const s = String(t.status || "").toUpperCase();
      if (s === "OPEN") counts.Open += 1;
      else if (s === "IN_PROGRESS") counts["In Progress"] += 1;
      else if (s === "RESOLVED") counts.Resolved += 1;
      else if (s === "CLOSED") counts.Closed += 1;
    });

    return counts;
  }, [tickets]);

  // Filtered tickets based on active tab + frontend filters (keyword, category)
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const s = String(t.status || "").toUpperCase();

      // Tab matching
      if (tab === "Open" && s !== "OPEN") return false;
      if (tab === "In Progress" && s !== "IN_PROGRESS") return false;
      if (tab === "Resolved" && s !== "RESOLVED") return false;
      if (tab === "Closed" && s !== "CLOSED") return false;

      // Status dropdown filter (when not already applied on server)
      if (filters.status && filters.status !== "All Statuses") {
        const expectedStatus = toStatusValue(filters.status);
        if (s !== expectedStatus) return false;
      }

      // Priority dropdown filter
      if (filters.priority && filters.priority !== "All Priorities") {
        const expectedPriority = toPriorityValue(filters.priority);
        if (String(t.priority || "").toUpperCase() !== expectedPriority) return false;
      }

      // Category dropdown filter
      if (filters.category && filters.category !== "All Categories") {
        if (String(t.category || "").toLowerCase() !== filters.category.toLowerCase()) return false;
      }

      // Keyword search (patron name, email, ticket #, order ID, message)
      if (filters.keyword && String(filters.keyword).trim()) {
        const q = String(filters.keyword).toLowerCase().trim();
        const matches =
          (t.ticketNumber && t.ticketNumber.toLowerCase().includes(q)) ||
          (t.fullName && t.fullName.toLowerCase().includes(q)) ||
          (t.email && t.email.toLowerCase().includes(q)) ||
          (t.orderId && t.orderId.toLowerCase().includes(q)) ||
          (t.category && t.category.toLowerCase().includes(q)) ||
          (t.message && t.message.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      // Descending order: latest queries always displayed at the top
      const timeA = new Date(a.createdAt || a.updatedAt || 0).getTime();
      const timeB = new Date(b.createdAt || b.updatedAt || 0).getTime();
      if (!isNaN(timeA) && !isNaN(timeB) && timeB !== timeA) {
        return timeB - timeA;
      }
      return String(b.ticketNumber || b.id || "").localeCompare(
        String(a.ticketNumber || a.id || ""),
        undefined,
        { numeric: true }
      );
    });
  }, [tickets, tab, filters]);

  // KPI calculations for KpiCard component
  const kpis = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => String(t.status).toUpperCase() === "OPEN").length;
    const inProgress = tickets.filter((t) => String(t.status).toUpperCase() === "IN_PROGRESS").length;
    const resolved = tickets.filter((t) =>
      ["RESOLVED", "CLOSED"].includes(String(t.status).toUpperCase())
    ).length;
    const urgent = tickets.filter((t) =>
      ["URGENT", "HIGH"].includes(String(t.priority).toUpperCase())
    ).length;

    const resolutionRate = total > 0 ? `${Math.round((resolved / total) * 100)}%` : "0%";

    return [
      [
        "Total Inquiries",
        String(total),
        total > 0 ? `${total} recorded` : "0 recorded",
        "All channels",
        "trust",
        FiInbox,
      ],
      [
        "Open Tickets",
        String(open),
        open > 0 ? `${open} needs action` : "Zero pending",
        "Awaiting reply",
        "danger",
        FiAlertCircle,
      ],
      [
        "In Progress",
        String(inProgress),
        inProgress > 0 ? `${inProgress} under review` : "No active cases",
        "In review",
        "warning",
        FiClock,
      ],
      [
        "Resolved & Closed",
        String(resolved),
        resolved > 0 ? `${resolved} completed` : "None yet",
        "Successfully closed",
        "success",
        FiCheckCircle,
      ],
      [
        "Urgent / High",
        String(urgent),
        urgent > 0 ? `${urgent} escalated` : "Zero escalated",
        "Priority SLA",
        "action",
        FiShield,
      ],
      [
        "Resolution Rate",
        resolutionRate,
        "Target >90%",
        "Concierge SLA",
        "purple",
        FiTrendingUp,
      ],
    ];
  }, [tickets]);

  // Detailed analytics breakdown
  const analyticsData = useMemo(() => {
    const total = tickets.length;

    // Status metrics
    const openCount = tickets.filter((t) => String(t.status).toUpperCase() === "OPEN").length;
    const inProgressCount = tickets.filter((t) => String(t.status).toUpperCase() === "IN_PROGRESS").length;
    const resolvedCount = tickets.filter((t) => String(t.status).toUpperCase() === "RESOLVED").length;
    const closedCount = tickets.filter((t) => String(t.status).toUpperCase() === "CLOSED").length;
    const totalResolved = resolvedCount + closedCount;

    // Category distribution
    const categoryCounts = {};
    tickets.forEach((t) => {
      const cat = t.category || "General Enquiry";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const categoryList = Object.entries(categoryCounts)
      .map(([name, count]) => ({
        name,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // Priority breakdown
    const priorityCounts = {
      URGENT: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };
    tickets.forEach((t) => {
      const p = String(t.priority || "MEDIUM").toUpperCase();
      if (priorityCounts[p] !== undefined) {
        priorityCounts[p] += 1;
      }
    });

    const priorityList = [
      {
        label: "Urgent",
        count: priorityCounts.URGENT,
        color: "#dc2626",
        bg: "bg-red-500",
        sla: "< 4h SLA",
      },
      {
        label: "High",
        count: priorityCounts.HIGH,
        color: "#ea580c",
        bg: "bg-amber-500",
        sla: "< 12h SLA",
      },
      {
        label: "Medium",
        count: priorityCounts.MEDIUM,
        color: "#0056c3",
        bg: "bg-blue-600",
        sla: "< 24h SLA",
      },
      {
        label: "Low",
        count: priorityCounts.LOW,
        color: "#64748b",
        bg: "bg-slate-500",
        sla: "< 48h SLA",
      },
    ].map((p) => ({
      ...p,
      percent: total > 0 ? Math.round((p.count / total) * 100) : 0,
    }));

    // Status lifecycle pipeline
    const statusLifecycle = [
      {
        label: "Open",
        key: "OPEN",
        count: openCount,
        percent: total > 0 ? Math.round((openCount / total) * 100) : 0,
        color: "#ea580c",
        bg: "bg-orange-500",
        desc: "New & pending response",
      },
      {
        label: "In Progress",
        key: "IN_PROGRESS",
        count: inProgressCount,
        percent: total > 0 ? Math.round((inProgressCount / total) * 100) : 0,
        color: "#0056c3",
        bg: "bg-blue-600",
        desc: "Under concierge review",
      },
      {
        label: "Resolved",
        key: "RESOLVED",
        count: resolvedCount,
        percent: total > 0 ? Math.round((resolvedCount / total) * 100) : 0,
        color: "#16a34a",
        bg: "bg-emerald-600",
        desc: "Solution dispatched",
      },
      {
        label: "Closed",
        key: "CLOSED",
        count: closedCount,
        percent: total > 0 ? Math.round((closedCount / total) * 100) : 0,
        color: "#475569",
        bg: "bg-slate-600",
        desc: "Archived & satisfied",
      },
    ];

    // Staff concierge assignment breakdown
    const teamCounts = {};
    tickets.forEach((t) => {
      const assigned = t.assignedTo && String(t.assignedTo).trim() ? t.assignedTo : "Unassigned";
      teamCounts[assigned] = (teamCounts[assigned] || 0) + 1;
    });

    const teamList = Object.entries(teamCounts)
      .map(([name, count]) => ({
        name,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        isUnassigned: name.toLowerCase() === "unassigned",
      }))
      .sort((a, b) => (b.isUnassigned ? -1 : a.isUnassigned ? 1 : b.count - a.count));

    const unassignedCount = teamCounts["Unassigned"] || 0;
    const assignedCount = total - unassignedCount;
    const assignmentRate = total > 0 ? Math.round((assignedCount / total) * 100) : 0;
    const urgentHighCount = priorityCounts.URGENT + priorityCounts.HIGH;

    return {
      total,
      openCount,
      inProgressCount,
      resolvedCount,
      closedCount,
      totalResolved,
      resolutionRate: total > 0 ? Math.round((totalResolved / total) * 100) : 0,
      urgentHighCount,
      urgentHighRate: total > 0 ? Math.round((urgentHighCount / total) * 100) : 0,
      unassignedCount,
      assignedCount,
      assignmentRate,
      categoryList,
      priorityList,
      statusLifecycle,
      teamList,
    };
  }, [tickets]);

  // Selection actions
  const toggleSelectRow = (id) => {
    setSelectedRowIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRowIds(filteredTickets.map((t) => t.id));
    } else {
      setSelectedRowIds([]);
    }
  };

  const clearSelection = () => {
    setSelectedRowIds([]);
  };

  /**
   * BULK UPDATE STATUS
   * PUT /api/admin/support/tickets/{id}/status
   */
  const bulkUpdateStatus = (newStatus) => {
    if (selectedRowIds.length === 0) return;
    setActionLoading(true);

    const normStatus = toStatusValue(newStatus);
    const promises = selectedRowIds.map((id) =>
      adminSupportService.updateTicketStatus(id, normStatus)
    );

    Promise.allSettled(promises)
      .then((results) => {
        const successfulIds = [];
        results.forEach((res, index) => {
          if (res.status === "fulfilled") {
            successfulIds.push(selectedRowIds[index]);
          }
        });

        if (successfulIds.length > 0) {
          setTickets((prev) =>
            prev.map((t) =>
              successfulIds.includes(t.id)
                ? { ...t, status: normStatus, updatedAt: new Date().toISOString() }
                : t
            )
          );
          showFeedback("success", `Updated ${successfulIds.length} queries to ${newStatus}`);
        }

        if (successfulIds.length < selectedRowIds.length) {
          showFeedback("error", "Some tickets could not be updated");
        }

        setSelectedRowIds([]);
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to update selected queries");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * BULK DELETE
   * DELETE /api/admin/support/tickets/{id}
   */
  const bulkDelete = () => {
    if (selectedRowIds.length === 0) return;

    setActionLoading(true);
    const promises = selectedRowIds.map((id) => adminSupportService.deleteTicket(id));

    Promise.allSettled(promises)
      .then((results) => {
        const deletedIds = [];
        results.forEach((res, index) => {
          if (res.status === "fulfilled") {
            deletedIds.push(selectedRowIds[index]);
          }
        });

        if (deletedIds.length > 0) {
          setTickets((prev) => prev.filter((t) => !deletedIds.includes(t.id)));
          showFeedback("success", `Removed ${deletedIds.length} inquiries`);
        }

        if (deletedIds.length < selectedRowIds.length) {
          showFeedback("error", "Some tickets could not be deleted");
        }

        setSelectedRowIds([]);
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to delete selected queries");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * OPEN TICKET DETAIL & FETCH REPLIES THREAD
   * GET /api/admin/support/tickets/{id}/replies
   */
  const openTicketDetail = (ticket) => {
    setSelectedTicket(ticket);
    setIsDetailOpen(true);

    adminSupportService
      .getReplies(ticket.id)
      .then((repliesList) => {
        const mappedReplies = Array.isArray(repliesList) ? repliesList : [];
        setSelectedTicket((prev) => {
          if (prev && String(prev.id) === String(ticket.id)) {
            return { ...prev, replies: mappedReplies };
          }
          return prev;
        });
      })
      .catch((err) => {
        console.warn("Could not load ticket replies thread:", err?.message);
      });
  };

  const closeTicketDetail = () => {
    setIsDetailOpen(false);
  };

  /**
   * UPDATE STATUS
   * PUT /api/admin/support/tickets/{id}/status
   */
  const updateStatus = (id, newStatus) => {
    setActionLoading(true);
    const norm = toStatusValue(newStatus);

    adminSupportService
      .updateTicketStatus(id, norm)
      .then(() => {
        setTickets((prev) =>
          prev.map((t) =>
            String(t.id) === String(id)
              ? { ...t, status: norm, updatedAt: new Date().toISOString() }
              : t
          )
        );
        if (selectedTicket && String(selectedTicket.id) === String(id)) {
          setSelectedTicket((prev) => ({
            ...prev,
            status: norm,
            updatedAt: new Date().toISOString(),
          }));
        }
        showFeedback("success", `Ticket status updated to ${newStatus}`);
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to update status");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * UPDATE PRIORITY
   * PUT /api/admin/support/tickets/{id}/priority
   */
  const updatePriority = (id, newPriority) => {
    setActionLoading(true);
    const norm = toPriorityValue(newPriority);

    adminSupportService
      .updateTicketPriority(id, norm)
      .then(() => {
        setTickets((prev) =>
          prev.map((t) =>
            String(t.id) === String(id)
              ? { ...t, priority: norm, updatedAt: new Date().toISOString() }
              : t
          )
        );
        if (selectedTicket && String(selectedTicket.id) === String(id)) {
          setSelectedTicket((prev) => ({
            ...prev,
            priority: norm,
            updatedAt: new Date().toISOString(),
          }));
        }
        showFeedback("success", `Priority adjusted to ${newPriority}`);
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to update priority");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * ASSIGN TICKET TO STAFF MEMBER
   * PUT /api/admin/support/tickets/{id}/assign
   * Body: { "assignedToId": 3 }
   * Note: An OPEN ticket becomes IN_PROGRESS on the backend.
   */
  const assignTicket = (id, assignedToId, staffName) => {
    setActionLoading(true);

    adminSupportService
      .assignTicket(id, assignedToId)
      .then(() => {
        setTickets((prev) =>
          prev.map((t) => {
            if (String(t.id) === String(id)) {
              const currentStatus = String(t.status || "").toUpperCase();
              const nextStatus = currentStatus === "OPEN" ? "IN_PROGRESS" : t.status;
              return {
                ...t,
                status: nextStatus,
                assignedToId: Number(assignedToId),
                assignedTo: staffName || `Staff #${assignedToId}`,
                updatedAt: new Date().toISOString(),
              };
            }
            return t;
          })
        );
        if (selectedTicket && String(selectedTicket.id) === String(id)) {
          setSelectedTicket((prev) => ({
            ...prev,
            status:
              String(prev.status || "").toUpperCase() === "OPEN"
                ? "IN_PROGRESS"
                : prev.status,
            assignedToId: Number(assignedToId),
            assignedTo: staffName || `Staff #${assignedToId}`,
            updatedAt: new Date().toISOString(),
          }));
        }
        showFeedback(
          "success",
          `Ticket assigned to ${staffName || `Staff #${assignedToId}`}`
        );
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to assign staff member");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * SEND REPLY TO PATRON
   * POST /api/admin/support/tickets/{id}/replies
   * Note: Moves OPEN to IN_PROGRESS and notifies customer inbox.
   */
  const sendReply = (id, replyText, optionalNewStatus = null) => {
    if (!replyText || !replyText.trim()) return;
    setActionLoading(true);

    const payload = {
      message: replyText.trim(),
      status: optionalNewStatus || undefined,
    };

    adminSupportService
      .addReply(id, payload)
      .then((replyObj) => {
        const nextStatus = optionalNewStatus
          ? toStatusValue(optionalNewStatus)
          : undefined;

        setTickets((prev) =>
          prev.map((t) => {
            if (String(t.id) === String(id)) {
              const currentStatus = String(t.status || "").toUpperCase();
              const autoStatus =
                nextStatus || (currentStatus === "OPEN" ? "IN_PROGRESS" : t.status);
              return {
                ...t,
                status: autoStatus,
                updatedAt: new Date().toISOString(),
                replies: [...(t.replies || []), replyObj],
              };
            }
            return t;
          })
        );
        if (selectedTicket && String(selectedTicket.id) === String(id)) {
          setSelectedTicket((prev) => {
            const currentStatus = String(prev.status || "").toUpperCase();
            const autoStatus =
              nextStatus || (currentStatus === "OPEN" ? "IN_PROGRESS" : prev.status);
            return {
              ...prev,
              status: autoStatus,
              updatedAt: new Date().toISOString(),
              replies: [...(prev.replies || []), replyObj],
            };
          });
        }
        showFeedback("success", "Reply dispatched to customer patron");
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to deliver reply");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * DELETE TICKET
   * DELETE /api/admin/support/tickets/{id}
   */
  const deleteTicket = (id) => {
    setActionLoading(true);

    adminSupportService
      .deleteTicket(id)
      .then(() => {
        setTickets((prev) => prev.filter((t) => String(t.id) !== String(id)));
        if (selectedTicket && String(selectedTicket.id) === String(id)) {
          setIsDetailOpen(false);
          setSelectedTicket(null);
        }
        showFeedback("success", "Support ticket removed");
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to delete ticket");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * CREATE TICKET (Admin "Create Query")
   * POST /contact (then PUT priority if specified)
   */
  const createTicket = (ticketData, onSuccess) => {
    setActionLoading(true);

    adminSupportService
      .createTicket(ticketData)
      .then((newTicket) => {
        setTickets((prev) => [newTicket, ...prev]);
        setIsCreateOpen(false);
        showFeedback(
          "success",
          `Inquiry ticket ${newTicket.ticketNumber || `#AMI-${newTicket.id}`} registered successfully`
        );
        if (onSuccess) onSuccess(newTicket);
      })
      .catch((err) => {
        showFeedback("error", err?.message || "Failed to create inquiry ticket");
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  /**
   * EXPORT INQUIRIES AS CSV
   */
  const exportCSV = (selectedOnly = false) => {
    const list =
      selectedOnly && selectedRowIds.length > 0
        ? filteredTickets.filter((t) => selectedRowIds.includes(t.id))
        : filteredTickets;

    if (list.length === 0) {
      showFeedback("error", "No inquiries available to export");
      return;
    }

    const headers = [
      "Ticket Number",
      "Full Name",
      "Email",
      "Topic Category",
      "Order ID",
      "Query Message",
      "Priority",
      "Status",
      "Assigned To",
      "Received Date",
    ];

    const rows = list.map((t) => [
      t.ticketNumber || `AMI-${t.id}`,
      `"${(t.fullName || "").replace(/"/g, '""')}"`,
      `"${(t.email || "").replace(/"/g, '""')}"`,
      `"${(t.category || "").replace(/"/g, '""')}"`,
      `"${(t.orderId || "").replace(/"/g, '""')}"`,
      `"${(t.message || "").replace(/"/g, '""')}"`,
      t.priority || "MEDIUM",
      t.status || "OPEN",
      `"${(t.assignedTo || "Unassigned").replace(/"/g, '""')}"`,
      `"${new Date(t.createdAt).toLocaleString()}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `customer_queries_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showFeedback("success", `Exported ${list.length} inquiries to CSV`);
  };

  const value = {
    tickets,
    filteredTickets,
    staffUsers,
    loading,
    actionLoading,
    feedback,
    tab,
    setTab,
    tabCounts,
    filters,
    selectedTicket,
    isDetailOpen,
    isCreateOpen,
    selectedRowIds,
    kpis,
    analyticsData,
    setFilter,
    resetFilters,
    toggleSelectRow,
    toggleSelectAll,
    clearSelection,
    bulkUpdateStatus,
    bulkDelete,
    openTicketDetail,
    closeTicketDetail,
    setIsCreateOpen,
    updateStatus,
    updatePriority,
    assignTicket,
    sendReply,
    deleteTicket,
    createTicket,
    exportCSV,
    refreshTickets: fetchTickets,
  };

  return (
    <AdminSupportContext.Provider value={value}>
      {children}
    </AdminSupportContext.Provider>
  );
}

export function useAdminSupport() {
  const context = useContext(AdminSupportContext);
  if (!context) {
    throw new Error("useAdminSupport must be used within an AdminSupportProvider");
  }
  return context;
}

export default AdminSupportContext;

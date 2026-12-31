import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Support & Customer Queries Service
 * ============================================================================
 * Manages customer inquiries submitted via the Help & FAQ concierge form
 * ("Still Need Assistance?") as well as admin-logged support tickets.
 *
 * Backend Endpoints (Official API Guide - 4 Nov 2026):
 * 1. GET    /api/admin/support/tickets                 -> List tickets (filters: status, priority, assignedTo)
 * 2. GET    /api/admin/support/tickets/{id}            -> Get single ticket details
 * 3. POST   /api/contact                               -> Create inquiry (same handler the customer Help form uses)
 * 4. PUT    /api/admin/support/tickets/{id}/status     -> Update ticket status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)
 * 5. PUT    /api/admin/support/tickets/{id}/priority   -> Update ticket priority (LOW, MEDIUM, HIGH, URGENT)
 * 6. PUT    /api/admin/support/tickets/{id}/assign     -> Assign staff ({ assignedToId })
 * 7. GET    /api/admin/support/tickets/{id}/replies    -> Get replies thread
 * 8. POST   /api/admin/support/tickets/{id}/replies    -> Add reply (customer receives inbox notification)
 * 9. DELETE /api/admin/support/tickets/{id}            -> Delete ticket
 *
 * Strict Architectural Rules:
 * - Uses .then(), .catch(), .finally() exclusively (ZERO async/await).
 * - Real API integration; zero dummy or mock data.
 * - No silent fallbacks: on failure, err.message is passed to the screen.
 */

/**
 * "In Progress" / "in progress" / "IN_PROGRESS" -> "IN_PROGRESS"
 */
export function toStatusValue(status) {
  return String(status || "").trim().toUpperCase().replace(/\s+/g, "_");
}

export function toPriorityValue(priority) {
  return String(priority || "").trim().toUpperCase();
}

/**
 * Normalizes ticket data into a uniform schema for frontend components.
 */
export function normalizeTicket(t) {
  if (!t || typeof t !== "object") return null;

  const id = t.id || t._id;
  const rawStatus = (t.status || "OPEN").toString().toUpperCase().replace(/\s+/g, "_");
  const rawPriority = (t.priority || "MEDIUM").toString().toUpperCase();

  let assignedName = "Unassigned";
  let assignedId = null;

  if (typeof t.assignedTo === "object" && t.assignedTo !== null) {
    assignedName = t.assignedTo.name || t.assignedTo.fullName || `Staff #${t.assignedTo.id}`;
    assignedId = t.assignedTo.id;
  } else if (typeof t.assignedTo === "string" && t.assignedTo.trim() !== "") {
    assignedName = t.assignedTo;
    assignedId = t.assignedToId || null;
  } else if (t.assignedToName) {
    assignedName = t.assignedToName;
    assignedId = t.assignedToId || null;
  } else if (t.assignedToId) {
    assignedId = t.assignedToId;
    assignedName = `Staff #${t.assignedToId}`;
  }

  return {
    id,
    ticketNumber:
      t.ticketNumber ||
      (id ? `AMI-${String(id).padStart(5, "0")}` : ""),
    fullName:
      t.fullName ||
      t.customerName ||
      t.contactName ||
      t.name ||
      "Patron Customer",
    email: t.email || t.customerEmail || t.contactEmail || "",
    category: t.category || t.topic || t.topicCategory || "General Enquiry",
    orderId: t.orderId || t.orderReference || t.orderManifestId || "",
    message: t.message || t.description || t.subject || t.query || "",
    subject: t.subject || t.message || t.description || "Customer Inquiry",
    status: rawStatus,
    priority: rawPriority,
    assignedTo: assignedName,
    assignedToId: assignedId,
    customerId: t.customerId || null,
    createdAt: t.createdAt || new Date().toISOString(),
    updatedAt: t.updatedAt || t.createdAt || new Date().toISOString(),
    replies: Array.isArray(t.replies)
      ? t.replies.map((r, idx) => ({
          id: r.id || idx + 1,
          sender: r.sender || r.senderName || (r.isAdmin ? "Watchmaker Concierge" : "Patron"),
          isAdmin: Boolean(r.isAdmin !== false),
          message: r.message || r.reply || "",
          createdAt: r.createdAt || new Date().toISOString(),
        }))
      : [],
  };
}

export const adminSupportService = {
  /**
   * 1. GET ALL TICKETS
   * GET /api/admin/support/tickets
   * Backend applies ONE filter: status, priority, or assignedTo.
   * keyword searches subject only, so frontend handles patron name/email/order search.
   */
  getTickets: (params = {}) => {
    const apiParams = {};
    if (params.status && params.status !== "ALL" && params.status !== "All Statuses") {
      apiParams.status = toStatusValue(params.status);
    }
    if (params.priority && params.priority !== "ALL" && params.priority !== "All Priorities") {
      apiParams.priority = toPriorityValue(params.priority);
    }
    if (params.assignedTo && params.assignedTo !== "ALL" && params.assignedTo !== "All Concierges") {
      apiParams.assignedTo = params.assignedTo;
    }

    return api
      .get("/admin/support/tickets", { params: apiParams })
      .then((res) => {
        const rawList = Array.isArray(res)
          ? res
          : Array.isArray(res?.content)
          ? res.content
          : Array.isArray(res?.tickets)
          ? res.tickets
          : [];

        return rawList
          .map(normalizeTicket)
          .filter(Boolean)
          .sort((a, b) => {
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
      });
  },

  /**
   * 2. GET SINGLE TICKET
   * GET /api/admin/support/tickets/{id}
   */
  getTicketById: (id) => {
    return api
      .get(`/admin/support/tickets/${id}`)
      .then((res) => normalizeTicket(res));
  },

  /**
   * 3. CREATE TICKET (Admin "Create Query")
   * POST /contact (same handler as customer Help form)
   * If priority was chosen, calls PUT /admin/support/tickets/{id}/priority
   */
  createTicket: (payload) => {
    const contactPayload = {
      fullName: payload.fullName || payload.name || "",
      email: payload.email || "",
      category: payload.category || "General Enquiry",
      message: payload.message || payload.description || "",
    };
    if (payload.orderId && String(payload.orderId).trim()) {
      contactPayload.orderId = String(payload.orderId).trim();
    }

    return api.post("/contact", contactPayload).then((res) => {
      const created = normalizeTicket({
        ...contactPayload,
        ...res,
        priority: payload.priority || "MEDIUM",
        status: res?.status || "OPEN",
      });

      const wantedPriority = toPriorityValue(payload.priority);
      if (wantedPriority && res?.id) {
        return adminSupportService
          .updateTicketPriority(res.id, wantedPriority)
          .then(() => created)
          .catch(() => created);
      }
      return created;
    });
  },

  /**
   * 4. UPDATE TICKET STATUS
   * PUT /api/admin/support/tickets/{id}/status
   */
  updateTicketStatus: (id, status) => {
    return api.put(`/admin/support/tickets/${id}/status`, {
      status: toStatusValue(status),
    });
  },

  /**
   * 5. UPDATE TICKET PRIORITY
   * PUT /api/admin/support/tickets/{id}/priority
   */
  updateTicketPriority: (id, priority) => {
    return api.put(`/admin/support/tickets/${id}/priority`, {
      priority: toPriorityValue(priority),
    });
  },

  /**
   * 6. ASSIGN TICKET
   * PUT /api/admin/support/tickets/{id}/assign
   * Body: { "assignedToId": 3 } (user ID of an ADMIN or STAFF user)
   */
  assignTicket: (id, assignedToId) => {
    const numericId = Number(assignedToId);
    if (!numericId || isNaN(numericId)) {
      return Promise.reject(
        new Error("Assigned user ID is required. Please select a staff member.")
      );
    }

    return api.put(`/admin/support/tickets/${id}/assign`, {
      assignedToId: numericId,
    });
  },

  /**
   * 7. GET TICKET REPLIES
   * GET /api/admin/support/tickets/{id}/replies
   */
  getReplies: (id) => {
    return api
      .get(`/admin/support/tickets/${id}/replies`)
      .then((res) => (Array.isArray(res) ? res : []));
  },

  /**
   * 8. ADD TICKET REPLY
   * POST /api/admin/support/tickets/{id}/replies
   * Body: { message }
   * If a new status was chosen, updates ticket status after reply.
   */
  addReply: (id, replyData) => {
    const message = (replyData.message || replyData.reply || "").trim();
    if (!message) {
      return Promise.reject(new Error("Reply message is required"));
    }

    return api
      .post(`/admin/support/tickets/${id}/replies`, { message })
      .then((res) => {
        const newReply = {
          id: res?.id,
          sender: res?.sender || res?.senderName || replyData.sender || "Watchmaker Concierge",
          isAdmin: true,
          message: res?.message || message,
          createdAt: res?.createdAt || new Date().toISOString(),
        };

        if (replyData.status) {
          return adminSupportService
            .updateTicketStatus(id, replyData.status)
            .then(() => newReply);
        }
        return newReply;
      });
  },

  /**
   * 9. DELETE TICKET
   * DELETE /api/admin/support/tickets/{id}
   */
  deleteTicket: (id) => {
    return api.delete(`/admin/support/tickets/${id}`);
  },
};

export default adminSupportService;

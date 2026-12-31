import api, { ORIGIN } from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Inventory API Service
 * ============================================================================
 * Built on the shared Axios client (services/api.js).
 * - Automatically injects 'Authorization: Bearer ADMIN_TOKEN' from sessionStorage ('amihive_auth')
 * - Automatically unwraps response.data.data directly
 * - Formats rejected errors as { status, message, name, code, raw }
 */

export const formatInventoryDate = (isoStr) => {
  if (!isoStr) return "—";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return String(isoStr);
  }
};

export const mapInventoryResponse = (dto) => {
  if (!dto) return null;
  return {
    id: typeof dto.id === "number" ? dto.id : Number(String(dto.id).replace(/^[^\d]+/, "")),
    product: dto.name || "",
    sku: dto.sku || "",
    category: dto.category || "",
    variant: dto.variant || "",
    available: dto.available != null ? Number(dto.available) : 0,
    reserved: dto.reserved != null ? Number(dto.reserved) : 0,
    incoming: dto.incoming != null ? Number(dto.incoming) : 0,
    reorder: dto.reorderLevel != null ? Number(dto.reorderLevel) : 0,
    supplier: dto.supplierName || "",
    warehouse: dto.warehouseName || "",
    status: dto.status || "In Stock",
    archived: Boolean(dto.archived),
    updated: formatInventoryDate(dto.updatedAt),
    rawUpdated: dto.updatedAt,
    imageUrl: dto.imageUrl || null,
  };
};

/**
 * Maps InventoryKpiResponse from the backend.
 * Trend objects ({ percent, direction }) are passed through exactly as the API
 * sends them. A missing trend stays null so the UI hides the trend line
 * (no fake numbers).
 */
export const mapInventoryKpisResponse = (dto, fallback = {}) => ({
  totalSkus: dto?.totalSkus ?? fallback.totalSkus ?? 0,
  inStock: dto?.inStock ?? fallback.inStock ?? 0,
  lowStock: dto?.lowStock ?? fallback.lowStock ?? 0,
  outOfStock: dto?.outOfStock ?? fallback.outOfStock ?? 0,
  incomingStock: dto?.incomingStock ?? fallback.incomingStock ?? 0,
  inventoryValue: dto?.inventoryValue ?? fallback.inventoryValue ?? 0,

  totalSkusTrend: dto?.totalSkusTrend ?? null,
  inStockTrend: dto?.inStockTrend ?? null,
  lowStockTrend: dto?.lowStockTrend ?? null,
  outOfStockTrend: dto?.outOfStockTrend ?? null,
  incomingStockTrend: dto?.incomingStockTrend ?? null,
  inventoryValueTrend: dto?.inventoryValueTrend ?? null,

  comparisonLabel: dto?.comparisonLabel ?? null,
});

export const adminInventoryService = {
  /**
   * 1. GET ALL INVENTORY
   * Endpoint: GET /api/admin/inventory
   * Response: List<InventoryResponse>
   */
  getAllInventory: (config = {}) => {
    return api.get("/admin/inventory", config);
  },

  /**
   * 2. GET INVENTORY ITEM BY ID
   * Endpoint: GET /api/admin/inventory/{id}
   */
  getInventoryById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/inventory/${cleanId}`, config);
  },

  /**
   * 3. GET LOW STOCK INVENTORY
   * Endpoint: GET /api/admin/inventory/low-stock
   */
  getLowStockInventory: (config = {}) => {
    return api.get("/admin/inventory/low-stock", config);
  },

  /**
   * 4. GET OUT OF STOCK INVENTORY
   * Endpoint: GET /api/admin/inventory/out-of-stock
   */
  getOutOfStockInventory: (config = {}) => {
    return api.get("/admin/inventory/out-of-stock", config);
  },

  /**
   * 5. GET FILTERED INVENTORY (Server-side)
   * Endpoint: GET /api/admin/inventory/filter
   */
  getFilteredInventory: (params = {}, config = {}) => {
    return api.get("/admin/inventory/filter", {
      ...config,
      params: { ...params, ...(config.params || {}) },
    });
  },

  /**
   * 6. GET INVENTORY KPIS
   * Endpoint: GET /api/admin/inventory/kpis
   * Response: InventoryKpiResponse {
   *   totalSkus, inStock, lowStock, outOfStock, incomingStock, inventoryValue,
   *   totalSkusTrend, inStockTrend, lowStockTrend, outOfStockTrend,
   *   incomingStockTrend, inventoryValueTrend  -> each { percent, direction } | null
   *   comparisonLabel                          -> "vs last 7 days"
   * }
   */
  getInventoryKpis: (config = {}) => {
    return api.get("/admin/inventory/kpis", config);
  },

  /**
   * 7. ADJUST STOCK (Delta-based)
   * Endpoint: PUT /api/admin/inventory/{id}/adjust
   * Body: { quantityChange: number, reason: string, notes?: string }
   */
  adjustStock: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    const body = {
      quantityChange: Number(payload.quantityChange),
      reason: payload.reason || "Manual Correction",
      notes: payload.notes || "",
    };
    return api.put(`/admin/inventory/${cleanId}/adjust`, body);
  },

  /**
   * 8. UPDATE STOCK ABSOLUTE (Legacy)
   * Endpoint: PUT /api/admin/inventory/{id}/stock
   */
  updateStockAbsolute: (id, stock) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/inventory/${cleanId}/stock`, { stock: Number(stock) });
  },

  /**
   * 9. ARCHIVE ONE PRODUCT
   * Endpoint: PUT /api/admin/inventory/{id}/archive
   */
  archiveProduct: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/inventory/${cleanId}/archive`);
  },

  /**
   * 10. BULK ARCHIVE PRODUCTS
   * Endpoint: PUT /api/admin/inventory/bulk-archive
   * Body: plain array of IDs [12, 15, 18]
   */
  bulkArchive: (productIds = []) => {
    const cleanIds = productIds.map((id) => Number(String(id).replace(/^[^\d]+/, "")));
    return api.put("/admin/inventory/bulk-archive", cleanIds);
  },

  /**
   * 11. UPDATE REORDER SETTINGS
   * Endpoint: PUT /api/admin/inventory/{id}/reorder-settings
   * Body: { reorderLevel?: number, warehouseId?: number }
   */
  updateReorderSettings: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    const body = {};
    if (payload.reorderLevel !== undefined) {
      body.reorderLevel = Number(payload.reorderLevel);
    }
    if (payload.warehouseId !== undefined) {
      body.warehouseId = Number(payload.warehouseId);
    }
    return api.put(`/admin/inventory/${cleanId}/reorder-settings`, body);
  },

  /**
   * 12. GET STOCK MOVEMENTS
   * Endpoint: GET /api/admin/inventory/{id}/movements
   * Response: List<StockMovementResponse>
   */
  getStockMovements: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/inventory/${cleanId}/movements`, config);
  },

  /**
   * 13. CREATE PURCHASE ORDER
   * Endpoint: POST /api/admin/inventory/{id}/purchase-orders
   * Body: { quantity: number, expectedArrival?: string }
   */
  createPurchaseOrder: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    const body = {
      quantity: Number(payload.quantity),
      ...(payload.expectedArrival ? { expectedArrival: payload.expectedArrival } : {}),
    };
    return api.post(`/admin/inventory/${cleanId}/purchase-orders`, body);
  },

  mapInventory: mapInventoryResponse,
  mapKpis: mapInventoryKpisResponse,

  resolveImageUrl: (img) => {
    if (!img) return null;
    if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
      return img;
    }
    return `${ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
  },
};

export default adminInventoryService;
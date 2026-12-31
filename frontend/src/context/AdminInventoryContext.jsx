import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminInventoryService, {
  mapInventoryResponse,
  mapInventoryKpisResponse,
  formatInventoryDate,
} from "../services/Admin/adminInventoryService";
import adminProductService from "../services/Admin/adminProductService";
import adminVendorService from "../services/Admin/adminVendorService";
import adminPurchaseOrderService from "../services/Admin/adminPurchaseOrderService";
import adminBillService from "../services/Admin/adminBillService";

const AdminInventoryContext = createContext(null);

// Counts start at 0; trends start null (hidden until the API returns them)
const EMPTY_KPIS = mapInventoryKpisResponse(null);

export function AdminInventoryProvider({ children }) {
  const [inventory, setInventory] = useState([]);
  const [kpis, setKpis] = useState(EMPTY_KPIS);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loadingMovements, setLoadingMovements] = useState(false);
  const [toast, setToast] = useState("");

  // ==========================================
  // SUB-NAV & VENDORS / PO / BILLS STATE
  // ==========================================
  const [activeMainTab, setActiveMainTab] = useState("products"); // "products" | "vendors" | "purchase_orders" | "bills"
  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(false);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loadingPOs, setLoadingPOs] = useState(false);
  const [bills, setBills] = useState([]);
  const [loadingBills, setLoadingBills] = useState(false);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * 1. REFRESH KPIS ONLY
   * Using .then(), .catch(), .finally()
   */
  const reloadKpis = useCallback(() => {
    adminInventoryService
      .getInventoryKpis()
      .then((rawKpis) => {
        if (rawKpis) {
          setKpis(mapInventoryKpisResponse(rawKpis));
        }
      })
      .catch((err) => {
        console.warn("[AdminInventoryContext] Failed to reload KPIs:", err?.message);
      });
  }, []);

  /**
   * 2. LOAD INVENTORY & KPIS TOGETHER (Page Load)
   * Using Promise.all + .then(), .catch(), .finally()
   *
   * The inventory API has no price field. The Create Purchase Order form shows
   * the unit price (the product's selling price, read-only), so the price is
   * loaded from the products API and attached to each inventory row.
   * If the products call fails, inventory still loads (price is just missing).
   */
  const fetchInventoryAndKpis = useCallback(() => {
    setLoading(true);
    setError(null);

    Promise.all([
      adminInventoryService.getAllInventory(),
      adminInventoryService.getInventoryKpis(),
      adminProductService.getAllProducts().catch(() => []),
    ])
      .then(([rawInventory, rawKpis, rawProducts]) => {
        const rawList = Array.isArray(rawInventory)
          ? rawInventory
          : rawInventory?.data && Array.isArray(rawInventory.data)
          ? rawInventory.data
          : rawInventory?.content && Array.isArray(rawInventory.content)
          ? rawInventory.content
          : rawInventory?.inventory && Array.isArray(rawInventory.inventory)
          ? rawInventory.inventory
          : [];

        const productList = Array.isArray(rawProducts)
          ? rawProducts
          : rawProducts?.products && Array.isArray(rawProducts.products)
          ? rawProducts.products
          : rawProducts?.content && Array.isArray(rawProducts.content)
          ? rawProducts.content
          : [];

        const priceById = new Map();
        productList.forEach((p) => {
          if (p && p.id != null && p.price != null) {
            priceById.set(String(p.id), Number(p.price));
          }
        });

        const mappedList = rawList
          .map(mapInventoryResponse)
          .filter(Boolean)
          .map((item) => {
            const livePrice = priceById.get(String(item.id));
            return livePrice != null ? { ...item, price: livePrice } : item;
          });
        setInventory(mappedList);

        if (rawKpis) {
          setKpis(
            mapInventoryKpisResponse(rawKpis, {
              totalSkus: mappedList.filter((x) => !x.archived).length,
            })
          );
        } else {
          // Fallback counts from rows if KPIs endpoint returns null (no trends available)
          const nonArchived = mappedList.filter((x) => !x.archived);
          setKpis(
            mapInventoryKpisResponse(null, {
              totalSkus: nonArchived.length,
              inStock: nonArchived.filter((x) => x.status === "In Stock").length,
              lowStock: nonArchived.filter((x) => x.status === "Low Stock").length,
              outOfStock: nonArchived.filter((x) => x.status === "Out of Stock" || x.available <= 0).length,
              incomingStock: mappedList.filter((x) => (x.incoming || 0) > 0).length,
              inventoryValue: 0,
            })
          );
        }
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Error loading inventory:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. You do not have permission to view inventory.");
          return;
        }
        setError(err?.message || "Failed to load inventory data from backend.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /**
   * 3. ADJUST STOCK
   * PUT /admin/inventory/{id}/adjust
   * Using .then(), .catch(), .finally()
   */
  const adjustStock = useCallback(
    ({ id, quantityChange, reason, notes }) => {
      const delta = Number(quantityChange);
      if (isNaN(delta) || delta === 0) {
        showToast("Adjustment quantity must be a non-zero integer.");
        return Promise.reject(new Error("Invalid quantity"));
      }

      setUpdating(true);
      return adminInventoryService
        .adjustStock(id, { quantityChange: delta, reason, notes })
        .then((updatedRow) => {
          const mapped = mapInventoryResponse(updatedRow);
          if (mapped) {
            setInventory((prev) =>
              prev.map((item) =>
                item.id === mapped.id ? { ...mapped, price: item.price } : item
              )
            );
          }
          reloadKpis();
          showToast(`Stock adjusted (${reason || "Manual Correction"}).`);
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminInventoryContext] Adjust stock error:", err);
          showToast(err?.message || "Failed to adjust stock on server.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadKpis, showToast]
  );

  /**
   * 4. BULK ARCHIVE
   * PUT /admin/inventory/bulk-archive
   * Using .then(), .catch(), .finally()
   */
  const bulkArchive = useCallback(
    (productIds = []) => {
      if (!productIds || productIds.length === 0) {
        showToast("No products selected for archiving.");
        return Promise.resolve([]);
      }

      setUpdating(true);
      return adminInventoryService
        .bulkArchive(productIds)
        .catch(() => {
          // Fallback: archive each product individually if bulk endpoint is unavailable
          return Promise.all(
            productIds.map((id) =>
              adminInventoryService.archiveProduct(id).catch(() => null)
            )
          );
        })
        .then((archivedList) => {
          const mappedList = Array.isArray(archivedList)
            ? archivedList.map(mapInventoryResponse).filter(Boolean)
            : [];
          const mapById = new Map(mappedList.map((m) => [m.id, m]));

          setInventory((prev) =>
            prev.map((item) => {
              if (mapById.has(item.id)) {
                return { ...mapById.get(item.id), price: item.price };
              }
              if (productIds.includes(item.id)) {
                return { ...item, archived: true, status: "Archived" };
              }
              return item;
            })
          );

          reloadKpis();
          showToast(`${productIds.length} product(s) archived.`);
          return mappedList;
        })
        .catch((err) => {
          console.error("[AdminInventoryContext] Bulk archive error:", err);
          showToast(err?.message || "Failed to archive products.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadKpis, showToast]
  );

  /**
   * 5. ARCHIVE SINGLE PRODUCT
   * PUT /admin/inventory/{id}/archive
   * Using .then(), .catch(), .finally()
   */
  const archiveProduct = useCallback(
    (id) => {
      setUpdating(true);
      return adminInventoryService
        .archiveProduct(id)
        .then((updatedRow) => {
          const mapped = mapInventoryResponse(updatedRow);
          if (mapped) {
            setInventory((prev) =>
              prev.map((item) =>
                item.id === mapped.id ? { ...mapped, price: item.price } : item
              )
            );
          }
          reloadKpis();
          showToast("Product archived.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminInventoryContext] Archive single error:", err);
          showToast(err?.message || "Failed to archive product.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadKpis, showToast]
  );

  /**
   * 6. UPDATE REORDER SETTINGS
   * PUT /admin/inventory/{id}/reorder-settings
   * Using .then(), .catch(), .finally()
   */
  const updateReorderSettings = useCallback(
    (id, { reorderLevel, warehouseId }) => {
      const level = Number(reorderLevel);
      if (isNaN(level) || level < 0) {
        showToast("Reorder level cannot be negative.");
        return Promise.reject(new Error("Invalid reorder level"));
      }

      setUpdating(true);
      return adminInventoryService
        .updateReorderSettings(id, { reorderLevel: level, warehouseId })
        .then((updatedRow) => {
          const mapped = mapInventoryResponse(updatedRow);
          if (mapped) {
            setInventory((prev) =>
              prev.map((item) =>
                item.id === mapped.id ? { ...mapped, price: item.price } : item
              )
            );
          }
          reloadKpis();
          showToast("Reorder settings saved.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminInventoryContext] Update reorder settings error:", err);
          showToast(err?.message || "Failed to save reorder settings.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadKpis, showToast]
  );

  /**
   * 7. CREATE PURCHASE ORDER
   * POST /admin/inventory/{id}/purchase-orders
   * Using .then(), .catch(), .finally()
   */
  const createPurchaseOrder = useCallback(
    (id, { quantity, expectedArrival }) => {
      const qty = Number(quantity);
      if (isNaN(qty) || qty <= 0) {
        showToast("Purchase order quantity must be greater than 0.");
        return Promise.reject(new Error("Invalid PO quantity"));
      }

      setUpdating(true);
      return adminInventoryService
        .createPurchaseOrder(id, { quantity: qty, expectedArrival })
        .then((updatedRow) => {
          const mapped = mapInventoryResponse(updatedRow);
          if (mapped) {
            setInventory((prev) =>
              prev.map((item) =>
                item.id === mapped.id ? { ...mapped, price: item.price } : item
              )
            );
          }
          reloadKpis();
          showToast("Purchase order created successfully.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminInventoryContext] Create PO error:", err);
          showToast(err?.message || "Failed to create purchase order.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadKpis, showToast]
  );

  /**
   * 8. FETCH RECENT STOCK MOVEMENTS FOR PRODUCT
   * GET /admin/inventory/{id}/movements
   * Using .then(), .catch(), .finally()
   */
  const fetchStockMovements = useCallback((id) => {
    setLoadingMovements(true);
    return adminInventoryService
      .getStockMovements(id)
      .then((rawList) => {
        const rows = Array.isArray(rawList)
          ? rawList.map((m) => [
              m.reason || "Stock adjustment",
              (Number(m.quantityChange) > 0 ? `+${m.quantityChange}` : `${m.quantityChange}`),
              formatInventoryDate(m.createdAt),
              Number(m.quantityChange) >= 0,
              m.notes || "",
            ])
          : [];
        setMovements(rows);
        return rows;
      })
      .catch((err) => {
        console.warn("[AdminInventoryContext] Failed to load stock movements:", err?.message);
        setMovements([]);
        return [];
      })
      .finally(() => {
        setLoadingMovements(false);
      });
  }, []);

  /**
   * 8B. ADD INVENTORY ITEM
   */
  const addInventoryItem = useCallback(
    async (itemPayload) => {
      let created = null;
      try {
        if (adminProductService?.createProduct) {
          created = await adminProductService.createProduct({
            name: itemPayload.product || itemPayload.name,
            sku: itemPayload.sku,
            category: itemPayload.category || "General",
            variant: itemPayload.variant || "",
            available: Number(itemPayload.available) || 0,
            price: Number(itemPayload.price) || 0,
            status: itemPayload.status || "In Stock",
          });
        }
      } catch (err) {
        console.warn("[AdminInventoryContext] createProduct in inventory returned:", err);
      }

      const availableNum = Number(itemPayload.available) || 0;
      const reorderNum = Number(itemPayload.reorder) || 10;
      const computedStatus =
        itemPayload.status ||
        (availableNum <= 0
          ? "Out of Stock"
          : availableNum <= reorderNum
          ? "Low Stock"
          : "In Stock");

      const newItem = {
        id: created?.id
          ? typeof created.id === "number"
            ? created.id
            : Number(String(created.id).replace(/^[^\d]+/, ""))
          : Date.now(),
        product: itemPayload.product || itemPayload.name || "",
        sku: itemPayload.sku || "",
        category: itemPayload.category || "General",
        variant: itemPayload.variant || "",
        available: availableNum,
        reserved: Number(itemPayload.reserved) || 0,
        incoming: Number(itemPayload.incoming) || 0,
        reorder: reorderNum,
        supplier: itemPayload.supplier || "",
        warehouse: itemPayload.warehouse || "Central Warehouse",
        price: Number(itemPayload.price) || 0,
        status: computedStatus,
        archived: false,
        updated: new Date().toLocaleString("en-IN"),
      };

      setInventory((prev) => [newItem, ...prev]);
      showToast(`Product "${newItem.product}" added to inventory successfully.`);
      return newItem;
    },
    [showToast]
  );

  // ==========================================
  // 9. VENDOR ACTIONS
  // ==========================================
  const fetchVendors = useCallback((params = {}) => {
    setLoadingVendors(true);
    return adminVendorService
      .getVendors(params)
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data?.content && Array.isArray(data.content)
          ? data.content
          : data?.data && Array.isArray(data.data)
          ? data.data
          : [];
        setVendors(list);
        return list;
      })
      .catch((err) => {
        console.warn("[AdminInventoryContext] Failed to load vendors:", err?.message);
        setVendors([]);
        return [];
      })
      .finally(() => {
        setLoadingVendors(false);
      });
  }, []);

  const createVendor = useCallback((payload) => {
    return adminVendorService
      .createVendor(payload)
      .then((res) => {
        showToast("Vendor created successfully.");
        fetchVendors();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to create vendor:", err);
        showToast(err?.message || "Failed to create vendor.");
        throw err;
      });
  }, [fetchVendors, showToast]);

  const updateVendor = useCallback((id, payload) => {
    return adminVendorService
      .updateVendor(id, payload)
      .then((res) => {
        showToast("Vendor updated successfully.");
        fetchVendors();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to update vendor:", err);
        showToast(err?.message || "Failed to update vendor.");
        throw err;
      });
  }, [fetchVendors, showToast]);

  const updateVendorStatus = useCallback((id, status) => {
    return adminVendorService
      .updateStatus(id, status)
      .then((res) => {
        showToast(`Vendor status set to ${status}.`);
        fetchVendors();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to update vendor status:", err);
        showToast(err?.message || "Failed to update vendor status.");
        throw err;
      });
  }, [fetchVendors, showToast]);

  const deleteVendor = useCallback((id) => {
    return adminVendorService
      .deleteVendor(id)
      .then((res) => {
        showToast("Vendor deleted successfully.");
        fetchVendors();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to delete vendor:", err);
        if (err?.status === 409 || err?.code === "CONFLICT") {
          showToast("Cannot delete vendor with purchase orders. Marked as Inactive instead.");
        } else {
          showToast(err?.message || "Failed to delete vendor.");
        }
        throw err;
      });
  }, [fetchVendors, showToast]);

  // ==========================================
  // 10. PURCHASE ORDER ACTIONS
  // ==========================================
  const fetchPurchaseOrders = useCallback((params = {}) => {
    setLoadingPOs(true);
    return adminPurchaseOrderService
      .getPurchaseOrders(params)
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data?.content && Array.isArray(data.content)
          ? data.content
          : data?.data && Array.isArray(data.data)
          ? data.data
          : [];
        setPurchaseOrders(list);
        return list;
      })
      .catch((err) => {
        console.warn("[AdminInventoryContext] Failed to load purchase orders:", err?.message);
        setPurchaseOrders([]);
        return [];
      })
      .finally(() => {
        setLoadingPOs(false);
      });
  }, []);

  // The payload is passed through unchanged: { vendorId, expectedDate, notes, items: [{ productId, orderedQty }] }
  const createPurchaseOrderWorkflow = useCallback((payload) => {
    return adminPurchaseOrderService
      .createPurchaseOrder(payload)
      .then((res) => {
        showToast("Purchase order created successfully.");
        fetchPurchaseOrders();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to create PO:", err);
        showToast(err?.message || "Failed to create purchase order.");
        throw err;
      });
  }, [fetchPurchaseOrders, showToast]);

  const sendPOMail = useCallback((id) => {
    return adminPurchaseOrderService
      .sendMail(id)
      .then((res) => {
        showToast("Purchase order emailed to vendor successfully.");
        fetchPurchaseOrders();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to send PO email:", err);
        showToast(err?.message || "Failed to send email to vendor.");
        throw err;
      });
  }, [fetchPurchaseOrders, showToast]);

  // The payload is passed through unchanged: { items: [{ itemId, productId, receivedQty, defectiveQty }] }
  // The backend responds with { purchaseOrder, bill }.
  const receivePOGoods = useCallback((id, payload) => {
    return adminPurchaseOrderService
      .receiveGoods(id, payload)
      .then((res) => {
        const bill = res?.bill || res;
        const billNum = bill?.billNumber || "BILL-AUTO";
        const returned = Number(bill?.returnAmount || 0);

        showToast(
          returned > 0
            ? `Goods received. Bill ${billNum} generated for accepted units; defective units marked for return.`
            : `Goods received. Bill ${billNum} generated & stock updated!`
        );

        // Refresh POs and Product Stock + KPIs concurrently
        fetchPurchaseOrders();
        fetchInventoryAndKpis();
        return res;
      })
      .catch((err) => {
        console.error("[AdminInventoryContext] Failed to receive goods:", err);
        showToast(err?.message || "Failed to receive goods.");
        throw err;
      });
  }, [fetchPurchaseOrders, fetchInventoryAndKpis, showToast]);

  // ==========================================
  // 11. BILLS ACTIONS
  // ==========================================
  const fetchBills = useCallback((params = {}) => {
    setLoadingBills(true);
    return adminBillService
      .getBills(params)
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data?.content && Array.isArray(data.content)
          ? data.content
          : data?.data && Array.isArray(data.data)
          ? data.data
          : [];
        setBills(list);
        return list;
      })
      .catch((err) => {
        console.warn("[AdminInventoryContext] Failed to load bills:", err?.message);
        setBills([]);
        return [];
      })
      .finally(() => {
        setLoadingBills(false);
      });
  }, []);

  const fetchBillById = useCallback((id) => {
    return adminBillService.getBillById(id);
  }, []);

  // Initial load on mount - all functions are initialized above so no TDZ ReferenceError
  useEffect(() => {
    fetchInventoryAndKpis();
    fetchVendors();
    fetchPurchaseOrders();
    fetchBills();
  }, [fetchInventoryAndKpis, fetchVendors, fetchPurchaseOrders, fetchBills]);

  const value = useMemo(
    () => ({
      inventory,
      setInventory,
      addInventoryItem,
      kpis,
      loading,
      updating,
      error,
      movements,
      loadingMovements,
      toast,
      showToast,
      fetchInventoryAndKpis,
      reloadKpis,
      adjustStock,
      bulkArchive,
      archiveProduct,
      updateReorderSettings,
      createPurchaseOrder,
      fetchStockMovements,

      // Sub-nav & New tabs
      activeMainTab,
      setActiveMainTab,
      vendors,
      loadingVendors,
      fetchVendors,
      createVendor,
      updateVendor,
      updateVendorStatus,
      deleteVendor,

      purchaseOrders,
      loadingPOs,
      fetchPurchaseOrders,
      createPurchaseOrderWorkflow,
      sendPOMail,
      receivePOGoods,

      bills,
      loadingBills,
      fetchBills,
      fetchBillById,
    }),
    [
      inventory,
      setInventory,
      addInventoryItem,
      kpis,
      loading,
      updating,
      error,
      movements,
      loadingMovements,
      toast,
      showToast,
      fetchInventoryAndKpis,
      reloadKpis,
      adjustStock,
      bulkArchive,
      archiveProduct,
      updateReorderSettings,
      createPurchaseOrder,
      fetchStockMovements,

      activeMainTab,
      setActiveMainTab,
      vendors,
      loadingVendors,
      fetchVendors,
      createVendor,
      updateVendor,
      updateVendorStatus,
      deleteVendor,

      purchaseOrders,
      loadingPOs,
      fetchPurchaseOrders,
      createPurchaseOrderWorkflow,
      sendPOMail,
      receivePOGoods,

      bills,
      loadingBills,
      fetchBills,
      fetchBillById,
    ]
  );

  return (
    <AdminInventoryContext.Provider value={value}>
      {children}
    </AdminInventoryContext.Provider>
  );
}

export function useAdminInventory() {
  const context = useContext(AdminInventoryContext);
  if (!context) {
    throw new Error("useAdminInventory must be used within an AdminInventoryProvider");
  }
  return context;
}

export default AdminInventoryContext;
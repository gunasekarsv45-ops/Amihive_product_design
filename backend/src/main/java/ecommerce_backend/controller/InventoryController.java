package ecommerce_backend.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.InventoryKpiResponse;
import ecommerce_backend.dto.InventoryResponse;
import ecommerce_backend.dto.PurchaseOrderRequest;
import ecommerce_backend.dto.ReorderSettingsRequest;
import ecommerce_backend.dto.StockAdjustmentRequest;
import ecommerce_backend.dto.StockMovementResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.ProductService;

@RestController
@RequestMapping("/api/admin/inventory")
public class InventoryController {

    private final ProductService productService;
    private final AdminAuthorizationService adminAuthorizationService;

    public InventoryController(
            ProductService productService,
            AdminAuthorizationService adminAuthorizationService) {

        this.productService = productService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // =========================================================
    // ADMIN AUTHORIZATION (same pattern as AdminController)
    // =========================================================

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "User not authenticated",
                                    null,
                                    "UNAUTHORIZED"
                            )
                    );
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {

            return ResponseEntity.status(403)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Admin access required",
                                    null,
                                    "FORBIDDEN"
                            )
                    );
        }

        return null;
    }

    // =========================================================
    // GET ALL INVENTORY
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllInventory(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<InventoryResponse> inventory = productService.getAllInventory();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Inventory retrieved successfully",
                        inventory,
                        null
                )
        );
    }

    // =========================================================
    // GET SINGLE PRODUCT INVENTORY BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getInventoryById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<InventoryResponse> inventory = productService.getInventoryById(id);

        if (inventory.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Product not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Inventory item retrieved successfully",
                        inventory.get(),
                        null
                )
        );
    }

    // =========================================================
    // GET LOW STOCK INVENTORY
    // =========================================================

    @GetMapping("/low-stock")
    public ResponseEntity<?> getLowStockInventory(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<InventoryResponse> lowStock = productService.getLowStockInventory();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Low stock inventory retrieved successfully",
                        lowStock,
                        null
                )
        );
    }

    // =========================================================
    // GET OUT OF STOCK INVENTORY
    // =========================================================

    @GetMapping("/out-of-stock")
    public ResponseEntity<?> getOutOfStockInventory(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<InventoryResponse> outOfStock = productService.getOutOfStockInventory();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Out of stock inventory retrieved successfully",
                        outOfStock,
                        null
                )
        );
    }

    // =========================================================
    // UPDATE STOCK (legacy - absolute value. Prefer /{id}/adjust below)
    // =========================================================

    @PutMapping("/{id}/stock")
    public ResponseEntity<?> updateStock(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> requestBody,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Integer newStock = requestBody.get("stock");

        if (newStock == null || newStock < 0) {
            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Invalid stock value. Must be 0 or greater.",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<InventoryResponse> updated = productService.updateStock(id, newStock);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Product not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Stock updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // GET FILTERED INVENTORY
    // =========================================================

    // GET /api/admin/inventory/filter?status=&category=&warehouse=&supplier=&search=
    @GetMapping("/filter")
    public ResponseEntity<?> getFilteredInventory(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String warehouse,
            @RequestParam(required = false) String supplier,
            @RequestParam(required = false) String search,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        List<InventoryResponse> result =
                productService.getFilteredInventory(status, category, warehouse, supplier, search);

        return ResponseEntity.ok(new ApiResponse<>(true, "Filtered inventory retrieved", result, null));
    }

    // =========================================================
    // GET KPI SUMMARY
    // =========================================================

    // GET /api/admin/inventory/kpis
    @GetMapping("/kpis")
    public ResponseEntity<?> getKpis(Authentication authentication) {
        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "KPIs retrieved", productService.getInventoryKpis(), null));
    }

    // =========================================================
    // ADJUST STOCK (delta-based)
    // =========================================================

    // PUT /api/admin/inventory/{id}/adjust  (delta-based, replaces old absolute /stock endpoint's role)
    @PutMapping("/{id}/adjust")
    public ResponseEntity<?> adjustStock(
            @PathVariable Long id,
            @RequestBody StockAdjustmentRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return productService.adjustStock(id, request)
                .map(r -> ResponseEntity.ok(new ApiResponse<>(true, "Stock adjusted", r, (String) null)))
                .orElse(ResponseEntity.status(404).body(new ApiResponse<>(false, "Product not found", null, "NOT_FOUND")));
    }

    // =========================================================
    // ARCHIVE / BULK ARCHIVE
    // =========================================================

    // PUT /api/admin/inventory/{id}/archive
    @PutMapping("/{id}/archive")
    public ResponseEntity<?> archiveProduct(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return productService.setArchived(id, true)
                .map(r -> ResponseEntity.ok(new ApiResponse<>(true, "Product archived", r, (String) null)))
                .orElse(ResponseEntity.status(404).body(new ApiResponse<>(false, "Product not found", null, "NOT_FOUND")));
    }

    // PUT /api/admin/inventory/bulk-archive
    @PutMapping("/bulk-archive")
    public ResponseEntity<?> bulkArchive(
            @RequestBody List<Long> productIds,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        List<InventoryResponse> result = productService.bulkArchive(productIds);
        return ResponseEntity.ok(new ApiResponse<>(true, "Products archived", result, null));
    }

    // =========================================================
    // REORDER SETTINGS
    // =========================================================

    // PUT /api/admin/inventory/{id}/reorder-settings
    @PutMapping("/{id}/reorder-settings")
    public ResponseEntity<?> updateReorderSettings(
            @PathVariable Long id,
            @RequestBody ReorderSettingsRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return productService.updateReorderSettings(id, request)
                .map(r -> ResponseEntity.ok(new ApiResponse<>(true, "Reorder settings updated", r, (String) null)))
                .orElse(ResponseEntity.status(404).body(new ApiResponse<>(false, "Product not found", null, "NOT_FOUND")));
    }

    // =========================================================
    // STOCK MOVEMENT HISTORY
    // =========================================================

    // GET /api/admin/inventory/{id}/movements
    @GetMapping("/{id}/movements")
    public ResponseEntity<?> getStockMovements(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Stock movements retrieved",
                productService.getStockMovements(id), null));
    }

    // =========================================================
    // PURCHASE ORDERS
    // =========================================================

    // POST /api/admin/inventory/{id}/purchase-orders
    @PostMapping("/{id}/purchase-orders")
    public ResponseEntity<?> createPurchaseOrder(
            @PathVariable Long id,
            @RequestBody PurchaseOrderRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return productService.createPurchaseOrder(id, request)
                .map(r -> ResponseEntity.ok(new ApiResponse<>(true, "Purchase order created", r, (String) null)))
                .orElse(ResponseEntity.status(404).body(new ApiResponse<>(false, "Product not found", null, "NOT_FOUND")));
    }
}
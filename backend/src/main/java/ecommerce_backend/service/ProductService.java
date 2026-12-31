package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.InventoryKpiResponse;
import ecommerce_backend.dto.InventoryResponse;
import ecommerce_backend.dto.PurchaseOrderRequest;
import ecommerce_backend.dto.ReorderSettingsRequest;
import ecommerce_backend.dto.StockAdjustmentRequest;
import ecommerce_backend.dto.StockMovementResponse;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.PurchaseOrder;
import ecommerce_backend.entity.StockMovement;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.PurchaseOrderRepository;
import ecommerce_backend.repository.StockMovementRepository;
import ecommerce_backend.repository.SupplierRepository;
import ecommerce_backend.repository.WarehouseRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final InventoryKpiTrendService inventoryKpiTrendService;

    public ProductService(
            ProductRepository productRepository,
            StockMovementRepository stockMovementRepository,
            SupplierRepository supplierRepository,
            WarehouseRepository warehouseRepository,
            PurchaseOrderRepository purchaseOrderRepository,
            InventoryKpiTrendService inventoryKpiTrendService) {

        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.supplierRepository = supplierRepository;
        this.warehouseRepository = warehouseRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.inventoryKpiTrendService = inventoryKpiTrendService;
    }

    // =========================================================
    // PRODUCT MANAGEMENT
    // =========================================================

    /*
     * CREATE PRODUCT
     *
     * Existing API:
     * POST /api/products
     *
     * Kept for older callers. Uses the price already set on the product.
     */
    public Product addProduct(Product product) {

        return addProduct(product, null);
    }

    /*
     * CREATE PRODUCT (MRP + discount percent)
     *
     * Used by:
     * POST /api/admin/products
     *
     * selling price = mrp - mrp * discountPercent / 100
     * If no discount is sent, the selling price equals the MRP.
     */
    public Product addProduct(
            Product product,
            Double discountPercent) {

        if (product != null && product.getMrp() != null) {

            if (discountPercent != null
                    && (discountPercent < 0 || discountPercent > 100)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Discount percent must be between 0 and 100"
                );
            }

            if (discountPercent != null || product.getPrice() == null) {

                product.setPrice(
                        PricingService.sellingPrice(
                                product.getMrp(),
                                discountPercent == null ? 0 : discountPercent
                        )
                );
            }
        }

        validateProduct(product);

        if (product.getName() != null) {
            product.setName(product.getName().trim());
        }

        if (product.getDescription() != null) {
            product.setDescription(product.getDescription().trim());
        }

        if (product.getCategory() != null) {
            product.setCategory(product.getCategory().trim());
        }

        if (product.getBrand() != null) {
            product.setBrand(product.getBrand().trim());
        }

        if (product.getCatalogPath() != null) {
            product.setCatalogPath(product.getCatalogPath().trim());
        }

        if (product.getSku() != null) {
            product.setSku(product.getSku().trim());
        }

        if (product.getVariant() != null) {
            product.setVariant(product.getVariant().trim());
        }

        if (product.getImageUrl() != null) {
            product.setImageUrl(product.getImageUrl().trim());
        }

        if (product.getStatus() == null
                || product.getStatus().isBlank()) {

            product.setStatus("Draft");

        } else {

            product.setStatus(
                    normalizeStatus(product.getStatus())
            );
        }

        if (product.getArchived() == null) {
            product.setArchived(false);
        }

        if (product.getReserved() == null) {
            product.setReserved(0);
        }

        if (product.getIncoming() == null) {
            product.setIncoming(0);
        }

        if (product.getStock() == null) {
            product.setStock(0);
        }

        if (product.getReorderLevel() == null) {
            product.setReorderLevel(10);
        }

        if ("Archived".equalsIgnoreCase(product.getStatus())) {
            product.setArchived(true);
        }

        product.setUpdatedAt(LocalDateTime.now());

        // createdAt drives the "Total SKUs" trend - always stamp on create
        product.setCreatedAt(LocalDateTime.now());

        return productRepository.save(product);
    }

    /*
     * GET ALL PRODUCTS
     *
     * Existing API:
     * GET /api/products
     *
     * Also used by:
     * GET /api/admin/products
     */
    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }

    /*
     * SEARCH PRODUCTS
     *
     * Existing API:
     * GET /api/products/search?keyword=...
     *
     * Also used by:
     * GET /api/admin/products/search?keyword=...
     *
     * Searches:
     * - name
     * - SKU
     * - category
     * - variant
     */
    public List<Product> searchProducts(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            return productRepository.findAll();
        }

        return productRepository.searchProductsByKeyword(
                keyword.trim()
        );
    }

    /*
     * GET PRODUCT BY ID
     *
     * Existing API:
     * GET /api/products/{id}
     *
     * Also used by:
     * GET /api/admin/products/{id}
     */
    public Optional<Product> getProductById(Long id) {

        return productRepository.findById(id);
    }

    // =========================================================
    // UPDATE PRODUCT
    // =========================================================

    /*
     * Kept for older callers (e.g. PUT /api/products/{id}).
     */
    public Optional<Product> updateProduct(
            Long id,
            Product request) {

        return updateProduct(id, request, null);
    }

    /*
     * UPDATE PRODUCT MANAGEMENT FIELDS
     *
     * Used by:
     * PUT /api/admin/products/{id}
     *
     * Only non-null fields from the request are updated.
     *
     * Pricing: if mrp and/or discountPercent is sent, the selling
     * price is recalculated as mrp - mrp * discountPercent / 100.
     * If only the MRP is sent, the existing discount is kept.
     * If only the discount is sent, the existing MRP is kept.
     */
    public Optional<Product> updateProduct(
            Long id,
            Product request,
            Double discountPercent) {

        return productRepository.findById(id)
                .map(existingProduct -> {

                    // -----------------------------------------
                    // BASIC PRODUCT INFORMATION
                    // -----------------------------------------

                    if (request.getName() != null) {

                        String name =
                                request.getName().trim();

                        if (name.isEmpty()) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Product name cannot be empty"
                            );
                        }

                        existingProduct.setName(name);
                    }

                    if (request.getDescription() != null) {

                        existingProduct.setDescription(
                                request.getDescription().trim()
                        );
                    }

                    // -----------------------------------------
                    // PRICING (MRP + discount % -> selling price)
                    // -----------------------------------------

                    if (request.getMrp() != null
                            || discountPercent != null) {

                        if (discountPercent != null
                                && (discountPercent < 0
                                        || discountPercent > 100)) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Discount percent must be between 0 and 100"
                            );
                        }

                        Double existingMrp =
                                existingProduct.getMrp() != null
                                        ? existingProduct.getMrp()
                                        : existingProduct.getPrice();

                        if (request.getMrp() == null
                                && existingMrp == null) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "MRP is required to apply a discount"
                            );
                        }

                        double newMrp =
                                request.getMrp() != null
                                        ? request.getMrp()
                                        : existingMrp;

                        if (newMrp < 0) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "MRP cannot be negative"
                            );
                        }

                        double discount =
                                discountPercent != null
                                        ? discountPercent
                                        : PricingService.discountPercentOf(
                                                existingMrp,
                                                existingProduct.getPrice()
                                        );

                        existingProduct.setMrp(newMrp);

                        existingProduct.setPrice(
                                PricingService.sellingPrice(
                                        newMrp,
                                        discount
                                )
                        );

                    } else if (request.getPrice() != null) {

                        // Legacy path: a caller that sends the selling price directly.
                        if (request.getPrice() < 0) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Product price cannot be negative"
                            );
                        }

                        existingProduct.setPrice(
                                request.getPrice()
                        );
                    }

                    if (request.getCategory() != null) {

                        existingProduct.setCategory(
                                request.getCategory().trim()
                        );
                    }

                    if (request.getBrand() != null) {

                        existingProduct.setBrand(
                                request.getBrand().trim()
                        );
                    }

                    if (request.getCatalogPath() != null) {

                        existingProduct.setCatalogPath(
                                request.getCatalogPath().trim()
                        );
                    }

                    if (request.getSku() != null) {

                        existingProduct.setSku(
                                request.getSku().trim()
                        );
                    }

                    if (request.getVariant() != null) {

                        existingProduct.setVariant(
                                request.getVariant().trim()
                        );
                    }

                    // -----------------------------------------
                    // PRODUCT STATUS
                    // -----------------------------------------

                    if (request.getStatus() != null
                            && !request.getStatus().isBlank()) {

                        String normalizedStatus =
                                normalizeStatus(
                                        request.getStatus()
                                );

                        existingProduct.setStatus(
                                normalizedStatus
                        );

                        /*
                         * Keep Product Management status
                         * and inventory archive state synchronized.
                         */
                        if ("Archived".equalsIgnoreCase(
                                normalizedStatus)) {

                            existingProduct.setArchived(true);

                        } else {

                            existingProduct.setArchived(false);
                        }
                    }

                    // -----------------------------------------
                    // STOCK
                    // -----------------------------------------

                    if (request.getStock() != null) {

                        if (request.getStock() < 0) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Product stock cannot be negative"
                            );
                        }

                        int oldStock =
                                existingProduct.getStock() != null
                                        ? existingProduct.getStock()
                                        : 0;

                        int stockDelta =
                                request.getStock() - oldStock;

                        existingProduct.setStock(
                                request.getStock()
                        );

                        /*
                         * Record the change so the inventory KPI
                         * trend can rebuild stock from 7 days ago.
                         */
                        if (stockDelta != 0) {

                            stockMovementRepository.save(
                                    new StockMovement(
                                            existingProduct,
                                            stockDelta,
                                            "Product Update",
                                            "Stock changed from product edit"
                                    )
                            );
                        }
                    }

                    // -----------------------------------------
                    // IMAGE
                    // -----------------------------------------

                    if (request.getImageUrl() != null) {

                        existingProduct.setImageUrl(
                                request.getImageUrl().trim()
                        );
                    }

                    // Gallery images: only touched when the request sent a list
                    if (request.hasImages()) {

                        existingProduct.setImages(request.getImages());

                        List<String> gallery = existingProduct.getImages();

                        if (!gallery.isEmpty()) {
                            existingProduct.setImageUrl(gallery.get(0));
                        }
                    }

                    // -----------------------------------------
                    // REORDER LEVEL
                    // -----------------------------------------

                    if (request.getReorderLevel() != null) {

                        if (request.getReorderLevel() < 0) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Reorder level cannot be negative"
                            );
                        }

                        existingProduct.setReorderLevel(
                                request.getReorderLevel()
                        );
                    }

                    // -----------------------------------------
                    // UPDATED TIMESTAMP
                    // -----------------------------------------

                    existingProduct.setUpdatedAt(
                            LocalDateTime.now()
                    );

                    return productRepository.save(
                            existingProduct
                    );
                });
    }

    // =========================================================
    // DELETE PRODUCT
    // =========================================================

    /*
     * DELETE /api/admin/products/{id}
     *
     * Permanently removes the product from the database.
     */
    public boolean deleteProduct(Long id) {

        if (!productRepository.existsById(id)) {
            return false;
        }

        productRepository.deleteById(id);

        return true;
    }

    // =========================================================
    // ARCHIVE PRODUCT
    // =========================================================

    /*
     * PRODUCT MANAGEMENT ARCHIVE
     *
     * Used by:
     * PATCH /api/products/{id}/archive
     * PATCH /api/admin/products/{id}/archive
     *
     * Product is NOT deleted from database.
     */
    public Optional<Product> archiveProduct(Long id) {

        return productRepository.findById(id)
                .map(product -> {

                    product.setArchived(true);
                    product.setStatus("Archived");

                    product.setUpdatedAt(
                            LocalDateTime.now()
                    );

                    return productRepository.save(product);
                });
    }

    // =========================================================
    // UNARCHIVE PRODUCT
    // =========================================================
    public Optional<Product> unarchiveProduct(Long id) {

        return productRepository.findById(id)
                .map(product -> {

                    product.setArchived(false);
                    product.setStatus("Draft");

                    product.setUpdatedAt(
                            LocalDateTime.now()
                    );

                    return productRepository.save(product);
                });
    }

    // =========================================================
    // PRODUCT VALIDATION
    // =========================================================

    private void validateProduct(Product product) {

        if (product == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product data is required"
            );
        }

        // -----------------------------------------
        // NAME
        // -----------------------------------------

        if (product.getName() == null
                || product.getName().trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product name is required"
            );
        }

        // -----------------------------------------
        // PRICE (calculated from MRP + discount)
        // -----------------------------------------

        if (product.getPrice() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "MRP is required. The selling price is calculated from MRP and discount percent"
            );
        }

        if (product.getPrice() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product price cannot be negative"
            );
        }

        // -----------------------------------------
        // MRP (optional)
        // -----------------------------------------

        if (product.getMrp() != null) {

            if (product.getMrp() < 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "MRP cannot be negative"
                );
            }

            if (product.getMrp() < product.getPrice()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "MRP cannot be less than the selling price"
                );
            }
        }

        // -----------------------------------------
        // STOCK
        // -----------------------------------------

        if (product.getStock() != null
                && product.getStock() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product stock cannot be negative"
            );
        }

        // -----------------------------------------
        // REORDER LEVEL
        // -----------------------------------------

        if (product.getReorderLevel() != null
                && product.getReorderLevel() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reorder level cannot be negative"
            );
        }

        // -----------------------------------------
        // RESERVED
        // -----------------------------------------

        if (product.getReserved() != null
                && product.getReserved() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reserved stock cannot be negative"
            );
        }

        // -----------------------------------------
        // INCOMING
        // -----------------------------------------

        if (product.getIncoming() != null
                && product.getIncoming() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incoming stock cannot be negative"
            );
        }
    }

    // =========================================================
    // NORMALIZE PRODUCT STATUS
    // =========================================================

    private String normalizeStatus(String status) {

        String normalized =
                status.trim();

        if ("draft".equalsIgnoreCase(normalized)) {
            return "Draft";
        }

        if ("published".equalsIgnoreCase(normalized)) {
            return "Published";
        }

        if ("archived".equalsIgnoreCase(normalized)) {
            return "Archived";
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid product status. Allowed values: Draft, Published, Archived"
        );
    }

    // =========================================================
    // LEGACY ABSOLUTE STOCK UPDATE
    // Existing InventoryController support
    // =========================================================

    public Optional<InventoryResponse> updateStock(
            Long id,
            Integer newStock) {

        if (newStock == null || newStock < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Stock cannot be negative"
            );
        }

        return productRepository.findById(id)
                .map(product -> {

                    int oldStock =
                            product.getStock() != null
                                    ? product.getStock()
                                    : 0;

                    int stockDelta =
                            newStock - oldStock;

                    product.setStock(newStock);
                    product.setUpdatedAt(
                            LocalDateTime.now()
                    );

                    productRepository.save(product);

                    /*
                     * Record the change so the inventory KPI
                     * trend can rebuild stock from 7 days ago.
                     */
                    if (stockDelta != 0) {

                        stockMovementRepository.save(
                                new StockMovement(
                                        product,
                                        stockDelta,
                                        "Manual Correction",
                                        "Absolute stock update"
                                )
                        );
                    }

                    return toInventoryResponse(product);
                });
    }

    // =========================================================
    // INVENTORY STATUS CALCULATION
    // =========================================================

    private String calculateStatus(Product p) {

        if (Boolean.TRUE.equals(p.getArchived())) {
            return "Archived";
        }

        if (p.getStock() == null
                || p.getStock() <= 0) {

            return "Out of Stock";
        }

        if (p.getReorderLevel() != null
                && p.getStock() <= p.getReorderLevel()) {

            return "Low Stock";
        }

        return "In Stock";
    }

    // =========================================================
    // PRODUCT -> INVENTORY RESPONSE
    // =========================================================

    private InventoryResponse toInventoryResponse(Product p) {

        return new InventoryResponse(
                p.getId(),
                p.getName(),
                p.getSku(),
                p.getVariant(),
                p.getImageUrl(),
                p.getCategory(),
                p.getStock(),
                p.getReserved(),
                p.getIncoming(),
                p.getReorderLevel(),
                p.getSupplier() != null
                        ? p.getSupplier().getName()
                        : null,
                p.getWarehouse() != null
                        ? p.getWarehouse().getName()
                        : null,
                calculateStatus(p),
                p.getArchived(),
                p.getUpdatedAt()
        );
    }

    // =========================================================
    // FILTERED + PAGINATED INVENTORY LIST
    // =========================================================

    public List<InventoryResponse> getFilteredInventory(
            String status,
            String category,
            String warehouse,
            String supplier,
            String search) {

        Specification<Product> spec =
                (root, query, cb) -> cb.conjunction();

        if (search != null
                && !search.isBlank()) {

            String like =
                    "%" + search.toLowerCase() + "%";

            spec = spec.and(
                    (root, query, cb) -> cb.or(
                            cb.like(
                                    cb.lower(
                                            root.get("name")
                                    ),
                                    like
                            ),
                            cb.like(
                                    cb.lower(
                                            root.get("sku")
                                    ),
                                    like
                            ),
                            cb.like(
                                    cb.lower(
                                            root.get("category")
                                    ),
                                    like
                            )
                    )
            );
        }

        if (category != null
                && !category.equalsIgnoreCase(
                        "All Categories")) {

            spec = spec.and(
                    (root, query, cb) ->
                            cb.equal(
                                    root.get("category"),
                                    category
                            )
            );
        }

        if (warehouse != null
                && !warehouse.equalsIgnoreCase(
                        "All Warehouses")) {

            spec = spec.and(
                    (root, query, cb) ->
                            cb.equal(
                                    root.join("warehouse")
                                            .get("name"),
                                    warehouse
                            )
            );
        }

        if (supplier != null
                && !supplier.equalsIgnoreCase(
                        "All Suppliers")) {

            spec = spec.and(
                    (root, query, cb) ->
                            cb.equal(
                                    root.join("supplier")
                                            .get("name"),
                                    supplier
                            )
            );
        }

        List<Product> products =
                productRepository.findAll(spec);

        return products.stream()
                .map(this::toInventoryResponse)
                .filter(r ->
                        status == null
                                || status.equalsIgnoreCase(
                                        "All Products")
                                || status.equalsIgnoreCase(
                                        "All Stock Status")
                                || r.getStatus()
                                        .equalsIgnoreCase(status)
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // INVENTORY KPI SUMMARY (with 7-day trends)
    // =========================================================

    public InventoryKpiResponse getInventoryKpis() {

        List<Product> all =
                productRepository.findAll();

        long total =
                all.stream()
                        .filter(p ->
                                !Boolean.TRUE.equals(
                                        p.getArchived()))
                        .count();

        long inStock =
                all.stream()
                        .filter(p ->
                                "In Stock".equals(
                                        calculateStatus(p)))
                        .count();

        long lowStock =
                all.stream()
                        .filter(p ->
                                "Low Stock".equals(
                                        calculateStatus(p)))
                        .count();

        long outOfStock =
                all.stream()
                        .filter(p ->
                                "Out of Stock".equals(
                                        calculateStatus(p)))
                        .count();

        long incoming =
                all.stream()
                        .filter(p ->
                                p.getIncoming() != null
                                        && p.getIncoming() > 0)
                        .count();

        double value =
                all.stream()
                        .filter(p ->
                                !Boolean.TRUE.equals(
                                        p.getArchived()))
                        .mapToDouble(p ->
                                (p.getPrice() != null
                                        ? p.getPrice()
                                        : 0)
                                        *
                                (p.getStock() != null
                                        ? p.getStock()
                                        : 0)
                        )
                        .sum();

        InventoryKpiResponse response =
                new InventoryKpiResponse(
                        total,
                        inStock,
                        lowStock,
                        outOfStock,
                        incoming,
                        value
                );

        inventoryKpiTrendService.applyTrends(response);

        return response;
    }

    // =========================================================
    // ADJUST STOCK
    // =========================================================

    public Optional<InventoryResponse> adjustStock(
            Long productId,
            StockAdjustmentRequest request) {

        Optional<Product> productOpt =
                productRepository.findById(productId);

        if (productOpt.isEmpty()) {
            return Optional.empty();
        }

        Product product =
                productOpt.get();

        int currentStock =
                product.getStock() != null
                        ? product.getStock()
                        : 0;

        int newStock =
                Math.max(
                        0,
                        currentStock
                                + request.getQuantityChange()
                );

        // Actual change (stock can't go below 0, so it may differ from the request)
        int actualChange =
                newStock - currentStock;

        product.setStock(newStock);
        product.setUpdatedAt(
                LocalDateTime.now()
        );

        productRepository.save(product);

        StockMovement movement =
                new StockMovement(
                        product,
                        actualChange,
                        request.getReason(),
                        request.getNotes()
                );

        stockMovementRepository.save(movement);

        return Optional.of(
                toInventoryResponse(product)
        );
    }

    // =========================================================
    // ARCHIVE / UNARCHIVE
    // EXISTING INVENTORY METHOD
    // =========================================================

    public Optional<InventoryResponse> setArchived(
            Long productId,
            boolean archived) {

        return productRepository.findById(productId)
                .map(product -> {

                    product.setArchived(archived);
                    product.setUpdatedAt(
                            LocalDateTime.now()
                    );

                    productRepository.save(product);

                    return toInventoryResponse(product);
                });
    }

    // =========================================================
    // BULK ARCHIVE
    // =========================================================

    public List<InventoryResponse> bulkArchive(
            List<Long> productIds) {

        List<Product> products =
                productRepository.findAllById(productIds);

        products.forEach(p -> {

            p.setArchived(true);
            p.setUpdatedAt(
                    LocalDateTime.now()
            );
        });

        productRepository.saveAll(products);

        return products.stream()
                .map(this::toInventoryResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // UPDATE REORDER SETTINGS
    // =========================================================

    public Optional<InventoryResponse> updateReorderSettings(
            Long productId,
            ReorderSettingsRequest request) {

        return productRepository.findById(productId)
                .map(product -> {

                    if (request.getReorderLevel() != null) {

                        if (request.getReorderLevel() < 0) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Reorder level cannot be negative"
                            );
                        }

                        product.setReorderLevel(
                                request.getReorderLevel()
                        );
                    }

                    if (request.getWarehouseId() != null) {

                        warehouseRepository.findById(
                                request.getWarehouseId()
                        ).ifPresent(
                                product::setWarehouse
                        );
                    }

                    product.setUpdatedAt(
                            LocalDateTime.now()
                    );

                    productRepository.save(product);

                    return toInventoryResponse(product);
                });
    }

    // =========================================================
    // STOCK MOVEMENT HISTORY
    // =========================================================

    public List<StockMovementResponse> getStockMovements(
            Long productId) {

        return stockMovementRepository
                .findByProductIdOrderByCreatedAtDesc(
                        productId
                )
                .stream()
                .map(m ->
                        new StockMovementResponse(
                                m.getId(),
                                m.getQuantityChange(),
                                m.getReason(),
                                m.getNotes(),
                                m.getCreatedAt()
                        )
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // CREATE PURCHASE ORDER
    // =========================================================

    public Optional<InventoryResponse> createPurchaseOrder(
            Long productId,
            PurchaseOrderRequest request) {

        Optional<Product> productOpt =
                productRepository.findById(productId);

        if (productOpt.isEmpty()) {
            return Optional.empty();
        }

        Product product =
                productOpt.get();

        PurchaseOrder po =
                new PurchaseOrder(
                        product,
                        product.getSupplier(),
                        request.getQuantity(),
                        request.getExpectedArrival()
                );

        purchaseOrderRepository.save(po);

        int currentIncoming =
                product.getIncoming() != null
                        ? product.getIncoming()
                        : 0;

        product.setIncoming(
                currentIncoming
                        + request.getQuantity()
        );

        product.setUpdatedAt(
                LocalDateTime.now()
        );

        productRepository.save(product);

        return Optional.of(
                toInventoryResponse(product)
        );
    }

    // =========================================================
    // INVENTORY LIST
    // =========================================================

    public List<InventoryResponse> getAllInventory() {

        return productRepository.findAll()
                .stream()
                .map(this::toInventoryResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // INVENTORY BY ID
    // =========================================================

    public Optional<InventoryResponse> getInventoryById(
            Long id) {

        return productRepository.findById(id)
                .map(this::toInventoryResponse);
    }

    // =========================================================
    // LOW STOCK INVENTORY
    // =========================================================

    public List<InventoryResponse> getLowStockInventory() {

        return productRepository.findAll()
                .stream()
                .map(this::toInventoryResponse)
                .filter(r ->
                        "Low Stock".equals(
                                r.getStatus()))
                .collect(Collectors.toList());
    }

    // =========================================================
    // OUT OF STOCK INVENTORY
    // =========================================================

    public List<InventoryResponse> getOutOfStockInventory() {

        return productRepository.findAll()
                .stream()
                .map(this::toInventoryResponse)
                .filter(r ->
                        "Out of Stock".equals(
                                r.getStatus()))
                .collect(Collectors.toList());
    }
}
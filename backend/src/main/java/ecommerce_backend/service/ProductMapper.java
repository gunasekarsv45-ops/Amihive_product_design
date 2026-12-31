package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ProductRequest;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.Supplier;
import ecommerce_backend.entity.Warehouse;
import ecommerce_backend.repository.SupplierRepository;
import ecommerce_backend.repository.WarehouseRepository;

@Component
public class ProductMapper {

    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;

    public ProductMapper(
            SupplierRepository supplierRepository,
            WarehouseRepository warehouseRepository) {

        this.supplierRepository = supplierRepository;
        this.warehouseRepository = warehouseRepository;
    }

    /*
     * ProductRequest -> Product entity
     *
     * id, createdAt, updatedAt, reserved, incoming and archived are
     * never taken from the request. They keep the entity defaults or
     * are set by ProductService.
     *
     * The selling price is never taken from the request. It is calculated
     * from MRP and discountPercent (price = mrp - mrp * discount / 100).
     *
     * Images: "images" is the full gallery list. The first image is also
     * stored as the primary imageUrl (product cards, inventory lists).
     */
    public Product toEntity(ProductRequest request) {

        if (request == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product data is required"
            );
        }

        validateImageUrl(request.getImageUrl());
        validateDiscount(request.getDiscountPercent());

        List<String> images = cleanImages(request.getImages());

        Product product = new Product();

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setMrp(request.getMrp());

        if (request.getMrp() != null && request.getDiscountPercent() != null) {

            product.setPrice(
                    PricingService.sellingPrice(
                            request.getMrp(),
                            request.getDiscountPercent()
                    )
            );
        }

        product.setCategory(request.getCategory());
        product.setBrand(request.getBrand());
        product.setCatalogPath(request.getCatalogPath());
        product.setSku(request.getSku());
        product.setVariant(request.getVariant());
        product.setStatus(request.getStatus());
        product.setStock(request.getStock());
        product.setReorderLevel(request.getReorderLevel());

        // Primary image + gallery
        String primary = request.getImageUrl();

        if (images != null) {

            product.setImages(images);

            if ((primary == null || primary.isBlank()) && !images.isEmpty()) {
                primary = images.get(0);
            }
        }

        product.setImageUrl(primary);

        if (request.getSupplierId() != null) {

            Supplier supplier = supplierRepository
                    .findById(request.getSupplierId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Supplier not found"
                            )
                    );

            product.setSupplier(supplier);
        }

        if (request.getWarehouseId() != null) {

            Warehouse warehouse = warehouseRepository
                    .findById(request.getWarehouseId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Warehouse not found"
                            )
                    );

            product.setWarehouse(warehouse);
        }

        return product;
    }

    private void validateDiscount(Double discountPercent) {

        if (discountPercent != null
                && (discountPercent < 0 || discountPercent > 100)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Discount percent must be between 0 and 100"
            );
        }
    }

    /*
     * Validates every gallery image and removes blanks / duplicates.
     * Returns null when the request did not send an images list at all
     * (so an update leaves the existing gallery untouched).
     */
    private List<String> cleanImages(List<String> images) {

        if (images == null) {
            return null;
        }

        List<String> out = new ArrayList<>();

        for (String url : images) {

            if (url == null || url.isBlank()) {
                continue;
            }

            validateImageUrl(url);

            String trimmed = url.trim();

            if (!out.contains(trimmed)) {
                out.add(trimmed);
            }
        }

        return out;
    }

    /*
     * Rejects browser-only preview URLs (blob:) and raw base64 (data:).
     * The image must be uploaded first via /api/admin/uploads/image
     * and the returned Cloudinary URL must be saved here.
     */
    private void validateImageUrl(String imageUrl) {

        if (imageUrl == null || imageUrl.isBlank()) {
            return;
        }

        String value = imageUrl.trim().toLowerCase();

        if (value.startsWith("blob:") || value.startsWith("data:")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "imageUrl must be a hosted URL. Upload the image to "
                            + "/api/admin/uploads/image first and send the returned url."
            );
        }
    }
}
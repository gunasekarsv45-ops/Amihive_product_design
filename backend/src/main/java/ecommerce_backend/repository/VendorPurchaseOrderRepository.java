package ecommerce_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.VendorPurchaseOrder;
import jakarta.persistence.LockModeType;

public interface VendorPurchaseOrderRepository extends JpaRepository<VendorPurchaseOrder, Long>,
        JpaSpecificationExecutor<VendorPurchaseOrder> {

    // Used to block vendor delete (409) when the vendor has purchase orders
    boolean existsByVendorId(Long vendorId);

    // Row lock so two simultaneous receives / mails on one PO cannot double count
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT po FROM VendorPurchaseOrder po WHERE po.id = :id")
    Optional<VendorPurchaseOrder> findByIdForUpdate(@Param("id") Long id);
}
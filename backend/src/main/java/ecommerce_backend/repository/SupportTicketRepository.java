package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import ecommerce_backend.entity.SupportTicket;

public interface SupportTicketRepository
        extends JpaRepository<SupportTicket, Long> {

    List<SupportTicket> findByStatus(String status);

    List<SupportTicket> findByPriority(String priority);

    List<SupportTicket> findByAssignedTo_Id(Long userId);

    List<SupportTicket> findByCustomer_Id(Long customerId);

    List<SupportTicket> findBySubjectContainingIgnoreCase(String keyword);

    // NEW — count of tickets still needing attention (used in Customer KPI card).
    // "Open" here means not yet resolved/closed.
    @Query("SELECT COUNT(t) FROM SupportTicket t WHERE t.status = 'OPEN' OR t.status = 'IN_PROGRESS'")
    Long countOpenTickets();
}
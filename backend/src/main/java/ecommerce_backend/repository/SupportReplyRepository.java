package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.SupportReply;

public interface SupportReplyRepository
        extends JpaRepository<SupportReply, Long> {

    List<SupportReply> findByTicket_IdOrderByCreatedAtAsc(Long ticketId);
}
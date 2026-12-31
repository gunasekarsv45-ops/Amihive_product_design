package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.SearchTerm;

public interface SearchTermRepository extends JpaRepository<SearchTerm, Long> {

    Optional<SearchTerm> findByTerm(String term);

    List<SearchTerm> findAllByOrderBySearchCountDescLastSearchedAtDesc(Pageable pageable);
}
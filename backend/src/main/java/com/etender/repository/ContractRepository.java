package com.etender.repository;

import com.etender.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {
    Optional<Contract> findByTenderId(Long tenderId);
    List<Contract> findByAllottedToId(Long userId);
    long countByAllottedToId(Long userId);
}

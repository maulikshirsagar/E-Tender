package com.etender.repository;

import com.etender.entity.AboutContent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AboutContentRepository extends JpaRepository<AboutContent, Long> { }

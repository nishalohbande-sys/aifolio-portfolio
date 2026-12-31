package com.aifolio.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.aifolio.model.PortfolioProfile;
public interface PortfolioProfileRepository extends JpaRepository<PortfolioProfile,Long>{}

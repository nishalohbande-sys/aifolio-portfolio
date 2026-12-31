package com.aifolio.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.aifolio.model.PortfolioItem;
public interface PortfolioItemRepository extends JpaRepository<PortfolioItem,Long>{
 List<PortfolioItem> findBySectionOrderByDisplayOrderAscIdAsc(String section);
}

package demo.banner.message;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BannerMessageRepository extends JpaRepository<BannerMessage, UUID> {

	List<BannerMessage> findAllByOrderByStartsAtAsc();
}

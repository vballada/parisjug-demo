package demo.banner.link;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TalkLinkRepository extends JpaRepository<TalkLink, UUID> {

	List<TalkLink> findAllByOrderByDisplayOrderAsc();
}

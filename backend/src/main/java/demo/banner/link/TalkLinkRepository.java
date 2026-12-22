package demo.banner.link;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TalkLinkRepository extends JpaRepository<TalkLink, Integer> {

	List<TalkLink> findAllByOrderByPositionAsc();
}

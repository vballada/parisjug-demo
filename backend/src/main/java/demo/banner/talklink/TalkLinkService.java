package demo.banner.talklink;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TalkLinkService {

	private final TalkLinkRepository repository;

	public TalkLinkService(TalkLinkRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	public List<TalkLink> links() {
		return repository.findAllByOrderByPositionAsc();
	}
}

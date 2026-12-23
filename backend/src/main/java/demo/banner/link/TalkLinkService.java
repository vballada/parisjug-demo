package demo.banner.link;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TalkLinkService {

	private final TalkLinkRepository repository;

	public TalkLinkService(TalkLinkRepository repository) {
		this.repository = repository;
	}

	public List<TalkLink> links() {
		return repository.findAllByOrderByDisplayOrderAsc();
	}
}

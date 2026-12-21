package demo.banner.talk;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TalkLinkService {

	private final TalkLinkRepository repository;
	private final QrCodeRenderer qrCodeRenderer;

	public TalkLinkService(TalkLinkRepository repository, QrCodeRenderer qrCodeRenderer) {
		this.repository = repository;
		this.qrCodeRenderer = qrCodeRenderer;
	}

	public List<TalkLink> links() {
		return repository.findAllByOrderByPositionAsc();
	}

	public String qrCode(UUID id) {
		var link = repository.findById(id).orElseThrow(() -> new TalkLinkNotFoundException(id));
		return qrCodeRenderer.svg(link.getUrl());
	}
}

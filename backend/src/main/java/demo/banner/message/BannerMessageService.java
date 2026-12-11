package demo.banner.message;

import java.time.Clock;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class BannerMessageService {

	private final BannerMessageRepository repository;
	private final Clock clock;

	public BannerMessageService(BannerMessageRepository repository, Clock clock) {
		this.repository = repository;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public List<BannerMessage> activeMessages() {
		var now = clock.instant();
		return repository.findAllByOrderByStartsAtAsc().stream().filter(m -> m.isActiveAt(now)).toList();
	}

	public BannerMessage create(BannerMessageRequest request) {
		var message = new BannerMessage(UUID.randomUUID(), request.text(), request.severity(),
				request.startsAt() != null ? request.startsAt() : clock.instant(), request.endsAt());
		return repository.save(message);
	}

	public BannerMessage update(UUID id, BannerMessageRequest request) {
		var message = repository.findById(id).orElseThrow(() -> new BannerMessageNotFoundException(id));
		message.update(request.text(), request.severity(),
				request.startsAt() != null ? request.startsAt() : message.getStartsAt(), request.endsAt());
		return message;
	}

	public void delete(UUID id) {
		if (!repository.existsById(id)) {
			throw new BannerMessageNotFoundException(id);
		}
		repository.deleteById(id);
	}
}

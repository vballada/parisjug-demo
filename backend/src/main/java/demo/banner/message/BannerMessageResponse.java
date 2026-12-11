package demo.banner.message;

import java.time.Instant;
import java.util.UUID;

public record BannerMessageResponse(UUID id, String text, Severity severity, Instant startsAt, Instant endsAt) {

	static BannerMessageResponse from(BannerMessage m) {
		return new BannerMessageResponse(m.getId(), m.getText(), m.getSeverity(), m.getStartsAt(), m.getEndsAt());
	}
}

package demo.banner.message;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "banner_message")
public class BannerMessage {

	@Id
	private UUID id;

	@Column(nullable = false, length = 200)
	private String text;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 16)
	private Severity severity;

	@Column(name = "starts_at", nullable = false)
	private Instant startsAt;

	@Column(name = "ends_at")
	private Instant endsAt;

	protected BannerMessage() {
	}

	public BannerMessage(UUID id, String text, Severity severity, Instant startsAt, Instant endsAt) {
		this.id = id;
		this.text = text;
		this.severity = severity;
		this.startsAt = startsAt;
		this.endsAt = endsAt;
	}

	public boolean isActiveAt(Instant now) {
		return !startsAt.isAfter(now) && (endsAt == null || endsAt.isAfter(now));
	}

	public void update(String text, Severity severity, Instant startsAt, Instant endsAt) {
		this.text = text;
		this.severity = severity;
		this.startsAt = startsAt;
		this.endsAt = endsAt;
	}

	public UUID getId() { return id; }
	public String getText() { return text; }
	public Severity getSeverity() { return severity; }
	public Instant getStartsAt() { return startsAt; }
	public Instant getEndsAt() { return endsAt; }
}

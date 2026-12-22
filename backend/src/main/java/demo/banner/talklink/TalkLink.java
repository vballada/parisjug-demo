package demo.banner.talklink;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "talk_link")
public class TalkLink {

	@Id
	private UUID id;

	@Column(nullable = false, length = 100)
	private String label;

	@Column(nullable = false, length = 500)
	private String url;

	@Column(name = "display_order", nullable = false, unique = true)
	private int position;

	protected TalkLink() {
	}

	public TalkLink(UUID id, String label, String url, int position) {
		this.id = id;
		this.label = label;
		this.url = url;
		this.position = position;
	}

	public UUID getId() { return id; }
	public String getLabel() { return label; }
	public String getUrl() { return url; }
	public int getPosition() { return position; }
}

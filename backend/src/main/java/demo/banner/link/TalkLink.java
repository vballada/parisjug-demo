package demo.banner.link;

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

	/** Display order. Internal: the API only exposes it as the order of the list. */
	@Column(nullable = false, unique = true)
	private int position;

	protected TalkLink() {
	}

	public UUID getId() { return id; }
	public String getLabel() { return label; }
	public String getUrl() { return url; }
}

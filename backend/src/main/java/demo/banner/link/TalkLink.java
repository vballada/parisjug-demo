package demo.banner.link;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A useful link of the talk. Read-only: the rows come from Liquibase. */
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
	private int displayOrder;

	protected TalkLink() {
	}

	public String getLabel() { return label; }
	public String getUrl() { return url; }
}

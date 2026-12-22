package demo.banner.link;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A useful link of the talk. The rows are release data: they come from a Liquibase changeset. */
@Entity
@Table(name = "talk_link")
public class TalkLink {

	@Id
	private UUID id;

	@Column(nullable = false, length = 100)
	private String label;

	@Column(nullable = false, length = 500)
	private String url;

	@Column(nullable = false, unique = true)
	private int position;

	protected TalkLink() {
	}

	public UUID getId() { return id; }
	public String getLabel() { return label; }
	public String getUrl() { return url; }
	public int getPosition() { return position; }
}

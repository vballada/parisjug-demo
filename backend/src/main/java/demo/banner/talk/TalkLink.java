package demo.banner.talk;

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
	private String title;

	@Column(nullable = false, length = 500)
	private String url;

	@Column(nullable = false, unique = true)
	private int position;

	protected TalkLink() {
	}

	public TalkLink(UUID id, String title, String url, int position) {
		this.id = id;
		this.title = title;
		this.url = url;
		this.position = position;
	}

	public UUID getId() { return id; }
	public String getTitle() { return title; }
	public String getUrl() { return url; }
	public int getPosition() { return position; }
}

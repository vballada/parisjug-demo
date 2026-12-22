package demo.banner.link;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "talk_link")
public class TalkLink {

	/** Unique, so it is the key. The column is not named "position", a keyword in some databases. */
	@Id
	@Column(name = "display_order")
	private int position;

	@Column(nullable = false, length = 100)
	private String label;

	@Column(nullable = false, length = 500)
	private String url;

	protected TalkLink() {
	}

	public int getPosition() { return position; }
	public String getLabel() { return label; }
	public String getUrl() { return url; }
}

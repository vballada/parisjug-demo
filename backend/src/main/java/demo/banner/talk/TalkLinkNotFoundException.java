package demo.banner.talk;

import java.util.UUID;

public class TalkLinkNotFoundException extends RuntimeException {

	public TalkLinkNotFoundException(UUID id) {
		super("Talk link not found: " + id);
	}
}

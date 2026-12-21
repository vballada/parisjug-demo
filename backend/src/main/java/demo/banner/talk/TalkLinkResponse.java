package demo.banner.talk;

import java.util.UUID;

public record TalkLinkResponse(UUID id, String title, String url, int position) {

	static TalkLinkResponse from(TalkLink l) {
		return new TalkLinkResponse(l.getId(), l.getTitle(), l.getUrl(), l.getPosition());
	}
}

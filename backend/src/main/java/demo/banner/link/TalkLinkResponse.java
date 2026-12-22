package demo.banner.link;

import java.util.UUID;

public record TalkLinkResponse(UUID id, String title, String url) {

	static TalkLinkResponse from(TalkLink link) {
		return new TalkLinkResponse(link.getId(), link.getTitle(), link.getUrl());
	}
}

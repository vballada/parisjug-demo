package demo.banner.link;

import java.util.UUID;

public record TalkLinkResponse(UUID id, String label, String url) {

	static TalkLinkResponse from(TalkLink l) {
		return new TalkLinkResponse(l.getId(), l.getLabel(), l.getUrl());
	}
}

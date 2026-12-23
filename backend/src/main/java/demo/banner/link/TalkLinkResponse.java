package demo.banner.link;

public record TalkLinkResponse(String label, String url) {

	static TalkLinkResponse from(TalkLink link) {
		return new TalkLinkResponse(link.getLabel(), link.getUrl());
	}
}

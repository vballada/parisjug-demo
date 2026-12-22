package demo.banner.talklink;

public record TalkLinkResponse(String label, String url, int position) {

	static TalkLinkResponse from(TalkLink l) {
		return new TalkLinkResponse(l.getLabel(), l.getUrl(), l.getPosition());
	}
}

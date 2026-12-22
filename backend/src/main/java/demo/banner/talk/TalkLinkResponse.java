package demo.banner.talk;

import java.util.UUID;

public record TalkLinkResponse(UUID id, String label, String url, String qrCode) {

	static TalkLinkResponse from(TalkLink l) {
		return new TalkLinkResponse(l.getId(), l.getLabel(), l.getUrl(), QrCodeSvg.dataUri(l.getUrl()));
	}
}

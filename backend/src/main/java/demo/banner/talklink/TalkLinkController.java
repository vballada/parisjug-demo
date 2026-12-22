package demo.banner.talklink;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Talk links API. Contract: api/openapi.yaml at the repo root. */
@RestController
@RequestMapping("/v1/talk-links")
public class TalkLinkController {

	private final TalkLinkService service;

	public TalkLinkController(TalkLinkService service) {
		this.service = service;
	}

	@GetMapping
	public List<TalkLinkResponse> list() {
		return service.links().stream().map(TalkLinkResponse::from).toList();
	}
}

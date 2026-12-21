package demo.banner.talk;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Talk links API (read only, public). Contract: api/openapi.yaml at the repo root. */
@RestController
@RequestMapping("/v1/talk-links")
public class TalkLinkController {

	static final String IMAGE_SVG = "image/svg+xml";

	private final TalkLinkService service;

	public TalkLinkController(TalkLinkService service) {
		this.service = service;
	}

	@GetMapping
	public List<TalkLinkResponse> list() {
		return service.links().stream().map(TalkLinkResponse::from).toList();
	}

	@GetMapping(value = "/{id}/qr-code", produces = IMAGE_SVG)
	public String qrCode(@PathVariable UUID id) {
		return service.qrCode(id);
	}

	@ExceptionHandler(TalkLinkNotFoundException.class)
	@ResponseStatus(HttpStatus.NOT_FOUND)
	public void notFound() {
	}
}

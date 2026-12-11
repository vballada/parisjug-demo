package demo.banner.message;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Banner messages API. Contract: api/openapi.yaml at the repo root. */
@RestController
@RequestMapping("/v1/banner-messages")
public class BannerMessageController {

	private final BannerMessageService service;

	public BannerMessageController(BannerMessageService service) {
		this.service = service;
	}

	@GetMapping
	public List<BannerMessageResponse> active() {
		return service.activeMessages().stream().map(BannerMessageResponse::from).toList();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public BannerMessageResponse create(@Valid @RequestBody BannerMessageRequest request) {
		return BannerMessageResponse.from(service.create(request));
	}

	@PutMapping("/{id}")
	public BannerMessageResponse update(@PathVariable UUID id, @Valid @RequestBody BannerMessageRequest request) {
		return BannerMessageResponse.from(service.update(id, request));
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable UUID id) {
		service.delete(id);
	}

	@ExceptionHandler(BannerMessageNotFoundException.class)
	@ResponseStatus(HttpStatus.NOT_FOUND)
	public void notFound() {
	}
}

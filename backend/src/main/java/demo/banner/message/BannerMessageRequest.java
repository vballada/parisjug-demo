package demo.banner.message;

import java.time.Instant;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BannerMessageRequest(
		@NotBlank @Size(max = 200) String text,
		@NotNull Severity severity,
		Instant startsAt,
		Instant endsAt) {
}

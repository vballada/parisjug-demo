package demo.banner.message;

import java.util.UUID;

public class BannerMessageNotFoundException extends RuntimeException {

	public BannerMessageNotFoundException(UUID id) {
		super("Banner message not found: " + id);
	}
}

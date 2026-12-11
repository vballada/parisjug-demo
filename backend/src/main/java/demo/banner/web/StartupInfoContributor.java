package demo.banner.web;

import java.time.Instant;
import java.util.Map;

import org.springframework.boot.actuate.info.Info;
import org.springframework.boot.actuate.info.InfoContributor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/** Adds "live.since" to /actuator/info: when this version of the app went live (proof for the demo). */
@Component
public class StartupInfoContributor implements InfoContributor {

	private volatile Instant liveSince;

	@EventListener(ApplicationReadyEvent.class)
	void ready() {
		liveSince = Instant.now();
	}

	@Override
	public void contribute(Info.Builder builder) {
		builder.withDetail("live", Map.of("since", liveSince == null ? "starting" : liveSince.toString()));
	}
}

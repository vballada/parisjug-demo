package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import demo.banner.message.BannerMessage;
import demo.banner.message.BannerMessageRepository;
import demo.banner.message.Severity;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class BannerMessageSteps {

	private static final String ADMIN = "Bearer test-admin-token";

	@Autowired
	private MockMvc mvc;

	@Autowired
	private BannerMessageRepository repository;

	private MvcResult last;

	@Before
	public void cleanDatabase() {
		repository.deleteAll();
	}

	@Given("an active message {string}")
	public void anActiveMessage(String text) {
		repository.save(new BannerMessage(UUID.randomUUID(), text, Severity.INFO,
				Instant.now().minus(1, ChronoUnit.DAYS), null));
	}

	@Given("an expired message {string}")
	public void anExpiredMessage(String text) {
		repository.save(new BannerMessage(UUID.randomUUID(), text, Severity.INFO,
				Instant.now().minus(2, ChronoUnit.DAYS), Instant.now().minus(1, ChronoUnit.DAYS)));
	}

	@When("an admin creates the message {string}")
	public void anAdminCreates(String text) throws Exception {
		last = mvc.perform(post("/v1/banner-messages").header("Authorization", ADMIN)
				.contentType(MediaType.APPLICATION_JSON).content(body(text))).andReturn();
	}

	@When("a non-admin creates the message {string}")
	public void aNonAdminCreates(String text) throws Exception {
		last = mvc.perform(post("/v1/banner-messages")
				.contentType(MediaType.APPLICATION_JSON).content(body(text))).andReturn();
	}

	@When("anyone lists the active messages")
	public void anyoneLists() throws Exception {
		last = mvc.perform(get("/v1/banner-messages")).andReturn();
	}

	@Then("the message is created")
	public void created() {
		assertThat(last.getResponse().getStatus()).isEqualTo(201);
	}

	@Then("the request is refused with status {int}")
	public void refused(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("the active messages contain {string}")
	public void contains(String text) throws Exception {
		assertThat(activeMessagesJson()).contains("\"" + text + "\"");
	}

	@Then("the active messages do not contain {string}")
	public void doesNotContain(String text) throws Exception {
		assertThat(activeMessagesJson()).doesNotContain("\"" + text + "\"");
	}

	private String activeMessagesJson() throws Exception {
		return mvc.perform(get("/v1/banner-messages")).andReturn().getResponse().getContentAsString();
	}

	private static String body(String text) {
		return "{\"text\":\"" + text + "\",\"severity\":\"INFO\"}";
	}
}

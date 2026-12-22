package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.jayway.jsonpath.JsonPath;

import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import demo.banner.talklink.TalkLink;
import demo.banner.talklink.TalkLinkRepository;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class TalkLinkSteps {

	@Autowired
	private MockMvc mvc;

	@Autowired
	private TalkLinkRepository repository;

	private MvcResult last;

	/** The startup links, when the scenario replaced them. */
	private List<TalkLink> startupLinks;

	@After
	public void restoreStartupLinks() {
		if (startupLinks != null) {
			repository.deleteAllInBatch();
			repository.saveAll(startupLinks);
		}
	}

	@Given("only these talk links, stored in this order:")
	public void onlyTheseTalkLinks(List<Map<String, String>> rows) {
		startupLinks = repository.findAll();
		repository.deleteAllInBatch();
		rows.forEach(row -> repository.saveAndFlush(new TalkLink(UUID.randomUUID(), row.get("label"), row.get("url"),
				Integer.parseInt(row.get("position")))));
	}

	@When("anyone lists the talk links")
	public void anyoneListsTheTalkLinks() throws Exception {
		last = mvc.perform(get("/v1/talk-links")).andReturn();
	}

	@Then("the talk links are served with status {int}")
	public void servedWithStatus(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("the talk links are exactly, in this order:")
	public void exactlyInThisOrder(List<Map<String, String>> rows) throws Exception {
		List<Map<String, Object>> expected = new ArrayList<>();
		rows.forEach(row -> expected.add(Map.of("position", Integer.valueOf(row.get("position")),
				"label", row.get("label"), "url", row.get("url"))));
		List<Map<String, Object>> actual = JsonPath.read(last.getResponse().getContentAsString(), "$");
		assertThat(actual).isEqualTo(expected);
	}
}

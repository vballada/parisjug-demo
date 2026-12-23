package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.jayway.jsonpath.JsonPath;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/** The links are tested as the changeset delivers them: no step inserts or deletes any. */
public class TalkLinkSteps {

	@Autowired
	private MockMvc mvc;

	private MvcResult last;

	@When("anyone lists the talk links")
	public void anyoneListsTheTalkLinks() throws Exception {
		last = mvc.perform(get("/v1/talk-links")).andReturn();
	}

	@Then("the response status is {int}")
	public void theResponseStatusIs(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("every talk link has an id, a label and a url")
	public void everyTalkLinkIsComplete() throws Exception {
		assertThat(talkLinks()).isNotEmpty().allSatisfy(link -> {
			assertThat(link).containsOnlyKeys("id", "label", "url");
			assertThat(UUID.fromString(link.get("id"))).isNotNull();
			assertThat(link.get("label")).isNotBlank();
			assertThat(link.get("url")).isNotBlank();
		});
	}

	@Then("the talk links are exactly, in this order:")
	public void theTalkLinksAreExactly(DataTable expected) throws Exception {
		assertThat(talkLinks())
				.map(link -> Map.of("label", link.get("label"), "url", link.get("url")))
				.containsExactlyElementsOf(expected.asMaps());
	}

	private List<Map<String, String>> talkLinks() throws Exception {
		return JsonPath.read(last.getResponse().getContentAsString(), "$");
	}
}

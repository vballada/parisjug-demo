package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import com.jayway.jsonpath.JsonPath;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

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

	@Then("the talk links are, in this order:")
	public void theTalkLinksAre(DataTable expected) throws Exception {
		List<Map<String, String>> links = JsonPath.read(last.getResponse().getContentAsString(), "$");
		assertThat(links).isEqualTo(expected.asMaps());
	}
}

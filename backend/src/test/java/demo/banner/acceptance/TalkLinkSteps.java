package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.util.List;
import java.util.Map;

import com.jayway.jsonpath.JsonPath;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

public class TalkLinkSteps {

	@Autowired
	private MockMvc mvc;

	private MvcResult last;

	@When("anyone lists the talk links")
	public void anyoneLists() throws Exception {
		last = mvc.perform(get("/v1/talk-links")).andReturn();
	}

	@Then("the talk links are returned with status {int}")
	public void returned(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("the talk links are, in order:")
	public void areInOrder(DataTable expected) throws Exception {
		List<Map<String, Object>> actual = JsonPath.read(last.getResponse().getContentAsString(), "$");
		List<Map<String, Object>> links = expected.asMaps().stream()
				.map(row -> Map.<String, Object>of("label", row.get("label"), "url", row.get("url"),
						"position", Integer.valueOf(row.get("position"))))
				.toList();
		assertThat(actual).isEqualTo(links);
	}
}

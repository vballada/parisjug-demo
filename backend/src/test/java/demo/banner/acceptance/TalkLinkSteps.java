package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import com.jayway.jsonpath.JsonPath;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class TalkLinkSteps {

	@Autowired
	private MockMvc mvc;

	private MvcResult last;

	@When("anyone lists the talk links")
	public void anyoneLists() throws Exception {
		last = mvc.perform(get("/v1/talk-links")).andReturn();
	}

	@Then("the talk links response status is {int}")
	public void status(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("the talk links response is a JSON array")
	public void jsonArray() throws Exception {
		assertThat(MediaType.parseMediaType(last.getResponse().getContentType())
				.isCompatibleWith(MediaType.APPLICATION_JSON)).isTrue();
		assertThat(body()).isInstanceOf(List.class);
	}

	@Then("the talk links are exactly, in this order:")
	public void exactly(DataTable expected) throws Exception {
		List<Map<String, Object>> links = expected.asMaps().stream()
				.map(row -> Map.<String, Object>of(
						"position", Integer.valueOf(row.get("position")),
						"label", row.get("label"),
						"url", row.get("url")))
				.toList();
		assertThat(body()).isEqualTo(links);
	}

	private Object body() throws Exception {
		return JsonPath.read(last.getResponse().getContentAsString(), "$");
	}
}

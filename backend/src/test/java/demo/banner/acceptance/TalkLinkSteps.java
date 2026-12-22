package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.util.List;
import java.util.Map;

import com.jayway.jsonpath.JsonPath;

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

	@Then("the response status is {int}")
	public void status(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("the talk links are, in order:")
	public void linksInOrder(List<Map<String, String>> expected) throws Exception {
		var actual = links().stream().map(l -> Map.of("label", l.get("label"), "url", l.get("url"))).toList();
		assertThat(actual).isEqualTo(expected);
	}

	@Then("there are {int} talk links")
	public void count(int count) throws Exception {
		assertThat(links()).hasSize(count);
	}

	@Then("the QR code of each talk link is an SVG data URI that decodes to its URL")
	public void qrCodesDecode() throws Exception {
		for (var link : links()) {
			assertThat(SvgQrCodeReader.decode(link.get("qrCode"))).isEqualTo(link.get("url"));
		}
	}

	private List<Map<String, String>> links() throws Exception {
		return JsonPath.read(last.getResponse().getContentAsString(), "$");
	}
}

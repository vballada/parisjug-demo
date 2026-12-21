package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.DecodeHintType;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.Result;
import com.google.zxing.ResultMetadataType;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.w3c.dom.Element;

/**
 * Steps of talk-links.feature. The QR codes are checked from the outside: the SVG is parsed, its dark
 * modules rasterised and decoded by ZXing's reader, which knows nothing of how the server drew them.
 */
public class TalkLinkSteps {

	/** Pixels per module when rasterising the SVG for the reader. */
	private static final int SCALE = 8;

	private static final JsonMapper JSON = new JsonMapper();

	@Autowired
	private MockMvc mvc;

	private MvcResult last;

	/** QR code answers of "each talk link", with the link they belong to. */
	private final List<Map.Entry<Map<String, Object>, MvcResult>> qrAnswers = new ArrayList<>();

	@When("anyone lists the talk links")
	public void anyoneListsTheTalkLinks() throws Exception {
		last = mvc.perform(get("/v1/talk-links")).andReturn();
	}

	@When("anyone gets the QR code of each talk link")
	public void anyoneGetsEachQrCode() throws Exception {
		for (var link : links()) {
			qrAnswers.add(Map.entry(link, mvc.perform(get("/v1/talk-links/{id}/qr-code", link.get("id"))).andReturn()));
		}
		assertThat(qrAnswers).hasSize(3);
	}

	@When("anyone gets the QR code of the talk link with id {string}")
	public void anyoneGetsQrCodeById(String id) throws Exception {
		last = mvc.perform(get("/v1/talk-links/{id}/qr-code", id)).andReturn();
	}

	@When("anyone gets the QR code of the talk link {string}")
	public void anyoneGetsQrCodeByTitle(String title) throws Exception {
		var link = links().stream().filter(l -> title.equals(l.get("title"))).findFirst().orElseThrow(
				() -> new AssertionError("No talk link titled " + title));
		last = mvc.perform(get("/v1/talk-links/{id}/qr-code", link.get("id"))).andReturn();
	}

	@Then("the response status is {int}")
	public void theResponseStatusIs(int status) {
		assertThat(last.getResponse().getStatus()).isEqualTo(status);
	}

	@Then("the talk links are, in this order:")
	public void theTalkLinksAre(DataTable expected) throws Exception {
		List<Map<String, Object>> actual = JSON.readValue(last.getResponse().getContentAsString(), new TypeReference<>() { });
		var rows = expected.asMaps();
		assertThat(actual).hasSameSizeAs(rows);
		for (int i = 0; i < rows.size(); i++) {
			var row = rows.get(i);
			assertThat(actual.get(i)).containsOnlyKeys("id", "title", "url", "position")
					.containsEntry("id", row.get("id"))
					.containsEntry("title", row.get("title"))
					.containsEntry("url", row.get("url"))
					.containsEntry("position", Integer.parseInt(row.get("position")));
		}
	}

	@Then("each QR code answer has status {int} and content type {string}")
	public void eachQrCodeAnswerHas(int status, String contentType) {
		assertThat(qrAnswers).isNotEmpty();
		for (var answer : qrAnswers) {
			var response = answer.getValue().getResponse();
			assertThat(response.getStatus()).isEqualTo(status);
			assertThat(response.getContentType()).startsWith(contentType);
		}
	}

	@Then("each QR code decodes to exactly its link's URL")
	public void eachQrCodeDecodesToItsUrl() throws Exception {
		assertThat(qrAnswers).isNotEmpty();
		for (var answer : qrAnswers) {
			var decoded = decode(Modules.of(svg(answer.getValue())));
			assertThat(decoded.getText()).isEqualTo(answer.getKey().get("url"));
		}
	}

	@Then("the QR code has a quiet zone of at least {int} modules on every side")
	public void theQrCodeHasAQuietZone(int minimum) throws Exception {
		var modules = Modules.of(svg(last));
		int moduleSize = modules.finderPatternWidth() / 7;
		assertThat(moduleSize).isPositive();
		assertThat(modules.minX / moduleSize).as("left").isGreaterThanOrEqualTo(minimum);
		assertThat(modules.minY / moduleSize).as("top").isGreaterThanOrEqualTo(minimum);
		assertThat((modules.width - 1 - modules.maxX) / moduleSize).as("right").isGreaterThanOrEqualTo(minimum);
		assertThat((modules.height - 1 - modules.maxY) / moduleSize).as("bottom").isGreaterThanOrEqualTo(minimum);
	}

	@Then("the QR code error correction level is M or higher")
	public void theErrorCorrectionLevelIsMOrHigher() throws Exception {
		var level = ErrorCorrectionLevel.valueOf(
				(String) decode(Modules.of(svg(last))).getResultMetadata().get(ResultMetadataType.ERROR_CORRECTION_LEVEL));
		assertThat(level).isIn(ErrorCorrectionLevel.M, ErrorCorrectionLevel.Q, ErrorCorrectionLevel.H);
	}

	private List<Map<String, Object>> links() throws Exception {
		var body = mvc.perform(get("/v1/talk-links")).andReturn().getResponse().getContentAsString();
		return JSON.readValue(body, new TypeReference<>() { });
	}

	private static String svg(MvcResult result) throws Exception {
		assertThat(result.getResponse().getStatus()).isEqualTo(200);
		return result.getResponse().getContentAsString(StandardCharsets.UTF_8);
	}

	/** Decodes like a phone camera would: no hint that the image is a clean barcode. */
	private static Result decode(Modules modules) throws Exception {
		int w = modules.width * SCALE;
		int h = modules.height * SCALE;
		int[] pixels = new int[w * h];
		for (int y = 0; y < h; y++) {
			for (int x = 0; x < w; x++) {
				pixels[y * w + x] = modules.dark[y / SCALE][x / SCALE] ? 0xFF000000 : 0xFFFFFFFF;
			}
		}
		var bitmap = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(w, h, pixels)));
		var hints = new EnumMap<DecodeHintType, Object>(DecodeHintType.class);
		hints.put(DecodeHintType.TRY_HARDER, Boolean.TRUE);
		return new QRCodeReader().decode(bitmap, hints);
	}

	/** The dark cells of the SVG, one cell per viewBox unit, rebuilt from its black rects. */
	private static final class Modules {

		final int width;
		final int height;
		final boolean[][] dark;
		int minX = Integer.MAX_VALUE, minY = Integer.MAX_VALUE, maxX = -1, maxY = -1;

		private Modules(int width, int height) {
			this.width = width;
			this.height = height;
			this.dark = new boolean[height][width];
		}

		static Modules of(String svg) throws Exception {
			var factory = DocumentBuilderFactory.newInstance();
			factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
			factory.setNamespaceAware(true);
			var root = factory.newDocumentBuilder()
					.parse(new ByteArrayInputStream(svg.getBytes(StandardCharsets.UTF_8))).getDocumentElement();
			assertThat(root.getLocalName()).isEqualTo("svg");
			var viewBox = root.getAttribute("viewBox").trim().split("\\s+");
			assertThat(viewBox).as("viewBox").hasSize(4);
			var modules = new Modules(Integer.parseInt(viewBox[2]), Integer.parseInt(viewBox[3]));
			var rects = root.getElementsByTagNameNS("*", "rect");
			for (int i = 0; i < rects.getLength(); i++) {
				var rect = (Element) rects.item(i);
				if (isBlack(rect)) {
					modules.fill(intAttr(rect, "x"), intAttr(rect, "y"), intAttr(rect, "width"), intAttr(rect, "height"));
				}
			}
			assertThat(modules.maxX).as("dark modules").isNotNegative();
			return modules;
		}

		private static boolean isBlack(Element rect) {
			for (var node = rect; node != null; node = node.getParentNode() instanceof Element p ? p : null) {
				if (node.hasAttribute("fill")) {
					var fill = node.getAttribute("fill").toLowerCase();
					return fill.equals("#000") || fill.equals("#000000") || fill.equals("black");
				}
			}
			return true; // SVG default fill is black
		}

		private static int intAttr(Element e, String name) {
			var value = e.getAttribute(name);
			return value.isEmpty() ? 0 : Integer.parseInt(value);
		}

		private void fill(int x, int y, int w, int h) {
			for (int j = y; j < y + h; j++) {
				for (int i = x; i < x + w; i++) {
					dark[j][i] = true;
					minX = Math.min(minX, i);
					minY = Math.min(minY, j);
					maxX = Math.max(maxX, i);
					maxY = Math.max(maxY, j);
				}
			}
		}

		/** Width of the top-left finder pattern's top edge: 7 modules. */
		int finderPatternWidth() {
			int x = minX;
			while (x < width && dark[minY][x]) {
				x++;
			}
			return x - minX;
		}
	}
}

package demo.banner.acceptance;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayInputStream;
import java.util.Arrays;
import java.util.Base64;
import java.util.regex.Pattern;

import javax.xml.parsers.DocumentBuilderFactory;

import com.google.zxing.BinaryBitmap;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;

import org.w3c.dom.Element;

/** Draws the SVG of a data URI into pixels, then reads it like a phone does. Fails on any shape it does not know. */
final class SvgQrCodeReader {

	private static final String PREFIX = "data:image/svg+xml;base64,";
	private static final int PIXELS_PER_UNIT = 8;
	private static final Pattern RECTANGLE = Pattern.compile("M(\\d+) (\\d+)h(\\d+)v(\\d+)h-\\3z");

	private final int size;
	private final int[] pixels;

	private SvgQrCodeReader(int units) {
		size = units * PIXELS_PER_UNIT;
		pixels = new int[size * size];
		// Dark page behind the image: the SVG must bring its own white background
		Arrays.fill(pixels, 0x000000);
	}

	static String decode(String dataUri) throws Exception {
		assertThat(dataUri).startsWith(PREFIX);
		var bytes = Base64.getDecoder().decode(dataUri.substring(PREFIX.length()));
		var svg = DocumentBuilderFactory.newInstance().newDocumentBuilder()
				.parse(new ByteArrayInputStream(bytes)).getDocumentElement();
		assertThat(svg.getTagName()).isEqualTo("svg");
		assertThat(svg.getAttribute("xmlns")).isEqualTo("http://www.w3.org/2000/svg");
		assertThat(svg.getAttribute("viewBox")).matches("0 0 (\\d+) \\1");

		var image = new SvgQrCodeReader(Integer.parseInt(svg.getAttribute("viewBox").split(" ")[2]));
		for (var node = svg.getFirstChild(); node != null; node = node.getNextSibling()) {
			image.draw((Element) node);
		}
		var source = new RGBLuminanceSource(image.size, image.size, image.pixels);
		return new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(source))).getText();
	}

	private void draw(Element shape) {
		int color = switch (shape.getAttribute("fill")) {
			case "#fff" -> 0xFFFFFF;
			case "#000" -> 0x000000;
			default -> throw new AssertionError("Unknown fill: " + shape.getAttribute("fill"));
		};
		switch (shape.getTagName()) {
			case "rect" -> fill(0, 0, Integer.parseInt(shape.getAttribute("width")),
					Integer.parseInt(shape.getAttribute("height")), color);
			case "path" -> {
				var path = shape.getAttribute("d");
				assertThat(RECTANGLE.matcher(path).replaceAll("")).as("path parts not understood").isEmpty();
				RECTANGLE.matcher(path).results().forEach(r -> fill(Integer.parseInt(r.group(1)),
						Integer.parseInt(r.group(2)), Integer.parseInt(r.group(3)), Integer.parseInt(r.group(4)), color));
			}
			default -> throw new AssertionError("Unknown shape: " + shape.getTagName());
		}
	}

	private void fill(int x, int y, int width, int height, int color) {
		for (int row = y * PIXELS_PER_UNIT; row < (y + height) * PIXELS_PER_UNIT; row++) {
			Arrays.fill(pixels, row * size + x * PIXELS_PER_UNIT, row * size + (x + width) * PIXELS_PER_UNIT, color);
		}
	}
}

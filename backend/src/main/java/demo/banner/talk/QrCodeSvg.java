package demo.banner.talk;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

/** Draws a text as a QR code: an SVG image, one unit per module, black on white. */
final class QrCodeSvg {

	private static final int QUIET_ZONE = 4;

	private QrCodeSvg() {
	}

	static String dataUri(String text) {
		var svg = svg(encode(text)).getBytes(StandardCharsets.UTF_8);
		return "data:image/svg+xml;base64," + Base64.getEncoder().encodeToString(svg);
	}

	private static BitMatrix encode(String text) {
		try {
			// Size 0: the smallest matrix, one cell per module
			return new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, Map.of(
					EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M,
					EncodeHintType.MARGIN, QUIET_ZONE));
		} catch (WriterException e) {
			throw new IllegalStateException("Cannot encode as a QR code: " + text, e);
		}
	}

	/** One rectangle per horizontal run of black modules. */
	private static String svg(BitMatrix matrix) {
		int size = matrix.getWidth();
		var path = new StringBuilder();
		for (int y = 0; y < size; y++) {
			for (int x = 0; x < size; x++) {
				int start = x;
				while (x < size && matrix.get(x, y)) {
					x++;
				}
				if (x > start) {
					int width = x - start;
					path.append("M%d %dh%dv1h-%dz".formatted(start, y, width, width));
				}
			}
		}
		return """
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %1$d %1$d" shape-rendering="crispEdges">\
				<rect width="%1$d" height="%1$d" fill="#fff"/><path fill="#000" d="%2$s"/></svg>"""
				.formatted(size, path);
	}
}

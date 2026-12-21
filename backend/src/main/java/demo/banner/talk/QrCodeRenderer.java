package demo.banner.talk;

import java.util.Map;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

import org.springframework.stereotype.Component;

/**
 * Renders a text as an SVG QR code: error correction M, 4-module quiet zone, black on white, one viewBox
 * unit per module so that the image scales to any size.
 */
@Component
public class QrCodeRenderer {

	static final int QUIET_ZONE = 4;

	private static final Map<EncodeHintType, Object> HINTS = Map.of(
			EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M,
			EncodeHintType.MARGIN, QUIET_ZONE,
			EncodeHintType.CHARACTER_SET, "UTF-8");

	public String svg(String text) {
		BitMatrix matrix;
		try {
			// Width and height 0: the smallest matrix, one cell per module, quiet zone included.
			matrix = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, HINTS);
		}
		catch (WriterException e) {
			throw new IllegalStateException("Cannot encode QR code", e);
		}
		int width = matrix.getWidth();
		int height = matrix.getHeight();
		var svg = new StringBuilder()
				.append("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 ").append(width).append(' ')
				.append(height).append("\" shape-rendering=\"crispEdges\">")
				.append("<rect width=\"").append(width).append("\" height=\"").append(height)
				.append("\" fill=\"#fff\"/>")
				.append("<g fill=\"#000\">");
		for (int y = 0; y < height; y++) {
			int x = 0;
			while (x < width) {
				if (!matrix.get(x, y)) {
					x++;
					continue;
				}
				int start = x;
				while (x < width && matrix.get(x, y)) {
					x++;
				}
				svg.append("<rect x=\"").append(start).append("\" y=\"").append(y).append("\" width=\"")
						.append(x - start).append("\" height=\"1\"/>");
			}
		}
		return svg.append("</g></svg>").toString();
	}
}

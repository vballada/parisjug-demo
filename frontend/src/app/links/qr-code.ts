import qrcode from 'qrcode-generator';

/** Light modules around the code, required by the QR standard for scanners to find it. */
const QUIET_ZONE = 4;

export interface QrCode {
  /** Side of the square, in modules, quiet zone included. */
  size: number;
  /** SVG path of the dark modules, one rectangle per horizontal run. */
  path: string;
}

export function qrCode(text: string): QrCode {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  let path = '';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      const start = col;
      while (col < count && qr.isDark(row, col)) col++;
      const run = col - start;
      if (run > 0) path += `M${start + QUIET_ZONE} ${row + QUIET_ZONE}h${run}v1h-${run}z`;
    }
  }
  return { size: count + 2 * QUIET_ZONE, path };
}

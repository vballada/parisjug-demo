import { toString } from 'qrcode';

/** QR code of the text as an SVG data URL: dark on white, with the 4-module quiet zone scanners expect. */
export async function qrCode(text: string): Promise<string> {
  const svg = await toString(text, {
    type: 'svg',
    margin: 4,
    color: { dark: '#000000', light: '#ffffff' },
  });
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

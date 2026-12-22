/** Mirrors the TalkLink schema of api/openapi.yaml. */
export interface TalkLink {
  id: string;
  label: string;
  url: string;
  /** An SVG image as a data URI, usable as an image source. */
  qrCode: string;
}

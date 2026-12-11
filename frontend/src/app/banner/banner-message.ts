/** Mirrors the BannerMessage schema of api/openapi.yaml. */
export type Severity = 'INFO' | 'SUCCESS' | 'WARNING';

export interface BannerMessage {
  id: string;
  text: string;
  severity: Severity;
  startsAt: string;
  endsAt?: string;
}

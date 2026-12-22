import { Component, computed, input } from '@angular/core';
import { create } from 'qrcode';

/** Quiet zone around the code, in modules: the QR standard asks for 4. */
const QUIET_ZONE = 4;

@Component({
  selector: 'app-qr-code',
  template: `
    <svg [attr.viewBox]="viewBox()" role="img" [attr.aria-label]="'QR code of ' + text()"
      shape-rendering="crispEdges" data-testid="qr-code">
      <rect width="100%" height="100%" fill="#fff" />
      <path [attr.d]="path()" fill="#000" />
    </svg>
  `,
  styles: `:host, svg { display: block; width: 100%; }`,
})
export class QrCode {
  readonly text = input.required<string>();

  private readonly modules = computed(() => create(this.text(), { errorCorrectionLevel: 'M' }).modules);

  protected readonly viewBox = computed(() => {
    const side = this.modules().size + 2 * QUIET_ZONE;
    return `0 0 ${side} ${side}`;
  });

  protected readonly path = computed(() => {
    const { size, data } = this.modules();
    let path = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (data[y * size + x]) path += `M${x + QUIET_ZONE} ${y + QUIET_ZONE}h1v1h-1z`;
      }
    }
    return path;
  });
}

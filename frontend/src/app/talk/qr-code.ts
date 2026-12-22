import { Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

/** White margin around the code, in modules: the minimum the QR standard asks for. */
const QUIET_ZONE = 4;

/** A QR code as inline SVG, always black on white whatever the page theme. */
@Component({
  selector: 'app-qr-code',
  template: `
    <svg
      data-testid="qr-code"
      aria-hidden="true"
      shape-rendering="crispEdges"
      [attr.viewBox]="'0 0 ' + code().size + ' ' + code().size"
    >
      <rect width="100%" height="100%" fill="#fff" />
      @for (bar of code().bars; track $index) {
        <rect
          class="dark"
          height="1"
          fill="#000"
          [attr.x]="bar.x"
          [attr.y]="bar.y"
          [attr.width]="bar.width"
        />
      }
    </svg>
  `,
  styles: `
    :host,
    svg {
      display: block;
      width: 100%;
    }
  `,
})
export class QrCode {
  readonly text = input.required<string>();

  protected readonly code = computed(() => {
    const qr = qrcode(0, 'M');
    qr.addData(this.text());
    qr.make();
    const count = qr.getModuleCount();
    // Rectangles, one per run of dark modules: browsers blur the edges of a path, not those of a rect.
    const bars: { x: number; y: number; width: number }[] = [];
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (!qr.isDark(row, col)) {
          continue;
        }
        if (col > 0 && qr.isDark(row, col - 1)) {
          bars[bars.length - 1].width++;
        } else {
          bars.push({ x: col + QUIET_ZONE, y: row + QUIET_ZONE, width: 1 });
        }
      }
    }
    return { size: count + 2 * QUIET_ZONE, bars };
  });
}

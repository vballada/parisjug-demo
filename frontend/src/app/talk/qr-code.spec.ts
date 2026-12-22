import { TestBed } from '@angular/core/testing';
import jsQR from 'jsqr';
import { QrCode } from './qr-code';

const URL = 'https://github.com/Fission-AI/OpenSpec';

describe('QrCode', () => {
  async function render() {
    const fixture = TestBed.createComponent(QrCode);
    fixture.componentRef.setInput('text', URL);
    await fixture.whenStable();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    const size = Number(svg.getAttribute('viewBox')!.split(' ')[2]);
    const dark = [...svg.querySelectorAll('rect.dark')].flatMap((bar) => {
      const [x, y, width] = ['x', 'y', 'width'].map((name) => Number(bar.getAttribute(name)));
      return Array.from({ length: width }, (_, i) => ({ x: x + i, y }));
    });
    return { svg, size, dark };
  }

  it('encodes exactly the text', async () => {
    const { size, dark } = await render();
    const scale = 4;
    const width = size * scale;
    const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
    for (const { x, y } of dark) {
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const offset = ((y * scale + dy) * width + x * scale + dx) * 4;
          pixels.fill(0, offset, offset + 3);
        }
      }
    }
    expect(jsQR(pixels, width, width)?.data).toBe(URL);
  });

  it('is black on white with a quiet zone of 4 modules', async () => {
    const { svg, size, dark } = await render();
    const positions = dark.flatMap(({ x, y }) => [x, y]);
    expect(Math.min(...positions)).toBe(4);
    expect(Math.max(...positions)).toBe(size - 5);
    expect(svg.querySelector('rect')!.getAttribute('fill')).toBe('#fff');
    expect(svg.querySelector('rect.dark')!.getAttribute('fill')).toBe('#000');
  });
});

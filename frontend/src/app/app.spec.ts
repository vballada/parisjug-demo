import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the shell with the Home navigation', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.name')?.textContent).toContain('My App');
    expect(el.querySelector('nav')?.textContent).toContain('Home');
  });

  it('opens the talk page from the sidebar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const link = el.querySelector<HTMLAnchorElement>('nav a[href="/links"]')!;
    expect(link.textContent).toContain('Talk');
    link.click();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/links');
    expect(el.querySelector('[data-testid="talk-title"]')?.textContent).toBe('Talk');
    expect(link.classList).toContain('active');
  });
});

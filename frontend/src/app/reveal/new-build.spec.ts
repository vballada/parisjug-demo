import { isNewBuild } from './new-build';

describe('isNewBuild', () => {
  const index = (script: string) => `<body><app-root></app-root><script src="${script}"></script></body>`;

  it('sees another build of the app', () => {
    expect(isNewBuild(index('main-NEW.js'), 'main-OLD.js')).toBe(true);
  });

  it('ignores the same build, an error page of the host, and a page without a known script', () => {
    expect(isNewBuild(index('main-OLD.js'), 'main-OLD.js')).toBe(false);
    expect(isNewBuild('<h1>Bad gateway</h1>', 'main-OLD.js')).toBe(false);
    expect(isNewBuild(index('main-NEW.js'), undefined)).toBe(false);
  });
});

import { DestroyRef, inject } from '@angular/core';

const FLAG = 'reveal';
const EVERY_MS = 5_000;

/** True when the served index.html is this app, but no longer loads the script this page runs. */
export function isNewBuild(html: string, script: string | null | undefined): boolean {
  return !!script && html.includes('<app-root') && !html.includes(script);
}

/**
 * Reloads the page once another front-end build is served, so that a missing page shows up by itself.
 * Only while the tab is looked at: coming back to it is what triggers the reveal. Errors are ignored
 * (the app may be restarting), the next check tries again.
 */
export function reloadOnNewBuild(): void {
  sessionStorage.removeItem(FLAG);
  const script = document.querySelector('script[src*="main"]')?.getAttribute('src');

  const check = async () => {
    if (document.hidden) return;
    try {
      const answer = await fetch('/', { cache: 'no-store', signal: AbortSignal.timeout(EVERY_MS) });
      if (stopped || !answer.ok || !isNewBuild(await answer.text(), script)) return;
      sessionStorage.setItem(FLAG, 'yes');
      location.reload();
    } catch {
      // Not reachable for now.
    }
  };

  let stopped = false;
  const timer = setInterval(check, EVERY_MS);
  document.addEventListener('visibilitychange', check);
  inject(DestroyRef).onDestroy(() => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
  });
}

/** Whether this load follows reloadOnNewBuild(). Answers yes once. */
export function takeReveal(): boolean {
  const asked = sessionStorage.getItem(FLAG) !== null;
  sessionStorage.removeItem(FLAG);
  return asked;
}

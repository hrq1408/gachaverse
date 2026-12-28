import assert from 'node:assert/strict';
import test from 'node:test';

test('renewed consent on the same route starts a measured context without replaying entry UTMs', async (t) => {
  const oldId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TESTONLY';
  const frames: { events: unknown[][]; load?: () => void }[] = [];
  let preference = 'accepted';
  const makeFrame = () => {
    const state: typeof frames[number] = { events: [] };
    frames.push(state);
    return { contentWindow: { JSON, gtag: (...args: unknown[]) => state.events.push(args), document: {
      createElement: () => ({}), head: { append() {} },
    } }, addEventListener: (_: string, load: () => void) => { state.load = load; }, remove() {} };
  };
  const globals = {
    localStorage: { getItem: () => preference },
    location: new URL('https://example.invalid/?utm_source=test'),
    window: new EventTarget(),
    document: Object.assign(new EventTarget(), {
      cookie: '', title: 'Test', visibilityState: 'visible', hasFocus: () => false,
      referrer: 'https://example.org/', createElement: makeFrame,
      body: { append() {} },
    }),
  };
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => { if (original) Object.defineProperty(globalThis, key, original); else Reflect.deleteProperty(globalThis, key); });
  }
  t.after(() => { if (oldId === undefined) delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID; else process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = oldId; });
  const { startAnalytics, trackPage, stopAnalytics } = await import('../src/lib/analytics');
  startAnalytics(); trackPage('/', ['/']); frames[0].load?.();
  const views = (index: number) => frames[index].events.filter(args => args[0] === 'event' && args[1] === 'page_view');
  assert.equal(views(0).length, 1);
  assert.equal((views(0)[0][2] as { page_location: string }).page_location, 'https://example.invalid/?utm_source=test');
  preference = 'declined'; stopAnalytics();
  preference = 'accepted'; startAnalytics(); trackPage('/', ['/']); frames[1].load?.();
  assert.equal(views(1).length, 1);
  assert.equal((views(1)[0][2] as { page_location: string }).page_location, 'https://example.invalid/');
  stopAnalytics();
});

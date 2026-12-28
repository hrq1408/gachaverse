import { entryAttribution } from './analytics-attribution';
import { editorialSlug, measuredTool } from './analytics-routes';

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
export const preferenceKey = 'gachaverse:analytics:v1';
export type Preference = 'accepted' | 'declined';

export function readPreference(): Preference | null {
  try {
    const value = localStorage.getItem(preferenceKey);
    return value === 'accepted' || value === 'declined' ? value : null;
  } catch { return null; }
}

type TagWindow = Window & {
  JSON: JSON;
  gtag: (...args: unknown[]) => void;
};
let ready = false;
let pending: unknown[][] = [];
let frame: HTMLIFrameElement | undefined;
let lastPath = '';
let currentLocation = '';
let currentTitle = '';
let previousLocation = '';
let currentReferrer = '';
let currentPageUrl = '';
let entry: ReturnType<typeof entryAttribution> | undefined;
let entrySent = false;
let lastMeasuredPath = '';
let activeSince: number | undefined;

function syncEngagement() {
  const now = performance.now();
  const elapsed = activeSince === undefined ? 0 : Math.floor(now - activeSince);
  activeSince = undefined;
  if (elapsed > 0 && currentLocation && readPreference() === 'accepted') {
    command('event', 'user_engagement', {
      engagement_time_msec: elapsed, page_location: currentPageUrl,
      page_title: currentTitle, page_referrer: currentReferrer,
    });
  }
}

function resumeEngagement() {
  if (activeSince === undefined && currentLocation && document.visibilityState === 'visible' && document.hasFocus()) {
    activeSince = performance.now();
  }
}

function onVisibilityChange() {
  if (document.visibilityState === 'visible') resumeEngagement();
  else syncEngagement();
}

function tracker() {
  return frame?.contentWindow as TagWindow | undefined;
}

function command(...args: unknown[]) {
  const win = tracker();
  if (win?.gtag && ready) win.gtag(...win.JSON.parse(JSON.stringify(args)));
  else if (frame) pending.push(args);
}

export function startAnalytics() {
  if (frame || readPreference() !== 'accepted' || !measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
  if (!entrySent) {
    const navigation = performance.getEntriesByType('navigation')[0];
    entry = entryAttribution(location.origin, navigation?.name ?? location.href, document.referrer);
  }
  // The tag gets its own document and history. Only approved App Router paths
  // are supplied to it, even when Enhanced Measurement observes history.
  frame = document.createElement('iframe');
  frame.hidden = true;
  frame.tabIndex = -1;
  frame.title = 'Medição de audiência';
  frame.referrerPolicy = 'no-referrer';
  frame.src = '/medicao.html';
  frame.addEventListener('load', initializeTag, { once: true });
  document.body.append(frame);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('focus', resumeEngagement);
  window.addEventListener('blur', syncEngagement);
  window.addEventListener('pagehide', syncEngagement);
  window.addEventListener('pageshow', resumeEngagement);
}

function initializeTag() {
  const win = tracker();
  if (!win || !measurementId || readPreference() !== 'accepted') return;
  const doc = win.document;
  const policy = doc.createElement('meta');
  policy.name = 'referrer';
  policy.content = 'no-referrer';
  doc.head.append(policy);
  ready = true;
  command('set', 'send_page_view', false);
  command('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  command('consent', 'update', { analytics_storage: 'granted' });
  win.gtag('js', new Date());
  command('config', measurementId, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_domain: location.hostname,
  });
  const script = doc.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  for (const args of pending) command(...args);
  pending = [];
  doc.head.append(script);
}

export function stopAnalytics() {
  const win = tracker();
  if (win && measurementId) {
    Reflect.set(win, 'ga-disable-' + measurementId, true);
    win.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  }
  document.removeEventListener('visibilitychange', onVisibilityChange);
  window.removeEventListener('focus', resumeEngagement);
  window.removeEventListener('blur', syncEngagement);
  window.removeEventListener('pagehide', syncEngagement);
  window.removeEventListener('pageshow', resumeEngagement);
  activeSince = undefined;
  frame?.remove();
  frame = undefined;
  ready = false;
  pending = [];
  entry = undefined;
  lastPath = lastMeasuredPath = currentLocation = previousLocation = currentTitle = currentReferrer = currentPageUrl = '';
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0];
    if (name === '_ga' || name === '_ga_' + measurementId?.slice(2)) {
      document.cookie = name + '=; Max-Age=0; Path=/';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
    }
  }
}

export function trackPage(path: string, allowedPaths: readonly string[]) {
  if (!tracker() || readPreference() !== 'accepted' || lastPath === path) return;
  syncEngagement();
  lastPath = path;
  previousLocation = currentLocation;
  currentLocation = allowedPaths.includes(path) ? location.origin + path : '';
  if (!currentLocation) {
    lastMeasuredPath = '';
    return;
  }
  currentTitle = document.title;
  resumeEngagement();
  currentPageUrl = currentLocation + (entry?.campaign ?? '');
  currentReferrer = entry?.referrer ?? previousLocation;
  // Set the same context for automatic and manual events. A destination config
  // would override later global context updates and pin it to the first route.
  const fields = { page_location: currentPageUrl, page_title: currentTitle, page_referrer: currentReferrer };
  command('set', fields);
  if (lastMeasuredPath === path) return;
  lastMeasuredPath = path;
  command('event', 'page_view', fields);
  entrySent = true;
  entry = undefined;
  if (previousLocation) {
    const previous = new URL(previousLocation).pathname;
    if ((editorialSlug(previous) && measuredTool(path)) ||
        (measuredTool(previous) && editorialSlug(path))) {
      command('event', 'tool_article_navigation', fields);
    }
  }
  if (path === '/conteudo/codigos/') command('event', 'redemption_center_view', fields);
  if (measuredTool(path) === 'calculadora-pity') command('event', 'pity_calculator_open', fields);
}

export function trackAction(name: 'game_click' | 'article_read' | 'redemption_click' | 'redemption_code_copy' | 'redemption_game_select' | 'pity_calculation' | 'pity_banner_change' | 'pity_calculator_reset' | 'commercial_offer_click' | 'article_link_click' | 'editorial_headline_click' | 'editorial_card_click' | 'tool_link_click' | 'calendar_link_click', fields: Record<string, string>) {
  if (currentLocation && readPreference() === 'accepted') command('event', name, {
    ...fields, page_location: currentPageUrl, page_title: currentTitle, page_referrer: currentReferrer,
  });
}

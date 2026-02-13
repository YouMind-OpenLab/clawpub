/**
 * analytics.ts — Client-side analytics utilities for agentdot.md
 * 
 * Provides event tracking, page view analytics, user behavior analysis,
 * funnel tracking, and A/B testing support. All data stays client-side
 * or is sent to our own API — no third-party trackers.
 */

// ============================================================================
// Types
// ============================================================================

export type EventCategory =
  | 'navigation'
  | 'interaction'
  | 'search'
  | 'agent'
  | 'collection'
  | 'auth'
  | 'share'
  | 'export'
  | 'submit'
  | 'error';

export type EventAction =
  | 'page_view'
  | 'click'
  | 'search'
  | 'view_agent'
  | 'star_agent'
  | 'unstar_agent'
  | 'fork_agent'
  | 'share_agent'
  | 'export_agent'
  | 'copy_config'
  | 'download_config'
  | 'view_collection'
  | 'create_collection'
  | 'submit_start'
  | 'submit_step'
  | 'submit_complete'
  | 'submit_abandon'
  | 'login'
  | 'signup'
  | 'error'
  | 'filter_change'
  | 'sort_change'
  | 'view_mode_change'
  | 'command_palette_open'
  | 'command_palette_select'
  | 'diff_view'
  | 'comment_post'
  | 'comment_reply';

export interface AnalyticsEvent {
  category: EventCategory;
  action: EventAction;
  label?: string;
  value?: number;
  metadata?: Record<string, string | number | boolean>;
  timestamp: number;
  sessionId: string;
  path: string;
  referrer?: string;
}

export interface PageView {
  path: string;
  title: string;
  referrer?: string;
  timestamp: number;
  sessionId: string;
  duration?: number;
  scrollDepth?: number;
}

export interface SessionInfo {
  id: string;
  startedAt: number;
  lastActiveAt: number;
  pageViews: number;
  events: number;
  entryPath: string;
  device: DeviceInfo;
}

export interface DeviceInfo {
  type: 'mobile' | 'tablet' | 'desktop';
  os: string;
  browser: string;
  screenWidth: number;
  screenHeight: number;
  language: string;
  timezone: string;
}

export interface FunnelStep {
  name: string;
  action: EventAction;
  timestamp?: number;
  completed: boolean;
}

export interface ABTestVariant {
  testId: string;
  variant: string;
  assignedAt: number;
}

// ============================================================================
// Session Management
// ============================================================================

const SESSION_KEY = 'agentdotmd-session';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getDeviceInfo(): DeviceInfo {
  if (typeof window === 'undefined') {
    return {
      type: 'desktop',
      os: 'unknown',
      browser: 'unknown',
      screenWidth: 0,
      screenHeight: 0,
      language: 'en',
      timezone: 'UTC',
    };
  }

  const ua = navigator.userAgent;
  const width = window.innerWidth;

  // Detect device type
  let type: DeviceInfo['type'] = 'desktop';
  if (width < 768) type = 'mobile';
  else if (width < 1024) type = 'tablet';

  // Detect OS
  let os = 'unknown';
  if (ua.includes('Mac')) os = 'macOS';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  // Detect browser
  let browser = 'unknown';
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';

  return {
    type,
    os,
    browser,
    screenWidth: window.innerWidth,
    screenHeight: window.innerHeight,
    language: navigator.language || 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  };
}

export function getOrCreateSession(): SessionInfo {
  if (typeof window === 'undefined') {
    return {
      id: 'ssr',
      startedAt: Date.now(),
      lastActiveAt: Date.now(),
      pageViews: 0,
      events: 0,
      entryPath: '/',
      device: getDeviceInfo(),
    };
  }

  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      const session: SessionInfo = JSON.parse(stored);
      // Check if session is still valid (within timeout)
      if (Date.now() - session.lastActiveAt < SESSION_TIMEOUT) {
        session.lastActiveAt = Date.now();
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
      }
    }
  } catch {
    // Ignore storage errors
  }

  // Create new session
  const session: SessionInfo = {
    id: generateSessionId(),
    startedAt: Date.now(),
    lastActiveAt: Date.now(),
    pageViews: 0,
    events: 0,
    entryPath: typeof window !== 'undefined' ? window.location.pathname : '/',
    device: getDeviceInfo(),
  };

  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore
  }

  return session;
}

function updateSession(updates: Partial<SessionInfo>): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      const session = { ...JSON.parse(stored), ...updates, lastActiveAt: Date.now() };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore
  }
}

// ============================================================================
// Event Queue
// ============================================================================

const EVENT_QUEUE_KEY = 'agentdotmd-event-queue';
const MAX_QUEUE_SIZE = 100;
const FLUSH_INTERVAL = 10000; // 10 seconds

let flushTimer: ReturnType<typeof setInterval> | null = null;

function getEventQueue(): AnalyticsEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(EVENT_QUEUE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function addToQueue(event: AnalyticsEvent): void {
  if (typeof window === 'undefined') return;
  try {
    const queue = getEventQueue();
    queue.push(event);
    // Keep queue bounded
    const trimmed = queue.slice(-MAX_QUEUE_SIZE);
    localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore
  }
}

async function flushQueue(): Promise<void> {
  if (typeof window === 'undefined') return;

  const queue = getEventQueue();
  if (queue.length === 0) return;

  try {
    const response = await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: queue }),
    });

    if (response.ok) {
      localStorage.removeItem(EVENT_QUEUE_KEY);
    }
  } catch {
    // Keep events in queue for retry
  }
}

/**
 * Start the analytics flush timer.
 */
export function startAnalytics(): void {
  if (typeof window === 'undefined' || flushTimer) return;
  flushTimer = setInterval(flushQueue, FLUSH_INTERVAL);

  // Flush on page unload
  window.addEventListener('beforeunload', () => {
    flushQueue();
  });

  // Flush on visibility change (tab hidden)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushQueue();
    }
  });
}

/**
 * Stop the analytics flush timer.
 */
export function stopAnalytics(): void {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
}

// ============================================================================
// Tracking Functions
// ============================================================================

/**
 * Track a custom analytics event.
 */
export function trackEvent(
  category: EventCategory,
  action: EventAction,
  label?: string,
  value?: number,
  metadata?: Record<string, string | number | boolean>
): void {
  const session = getOrCreateSession();

  const event: AnalyticsEvent = {
    category,
    action,
    label,
    value,
    metadata,
    timestamp: Date.now(),
    sessionId: session.id,
    path: typeof window !== 'undefined' ? window.location.pathname : '/',
    referrer: typeof document !== 'undefined' ? document.referrer : undefined,
  };

  addToQueue(event);
  updateSession({ events: session.events + 1 });
}

/**
 * Track a page view.
 */
export function trackPageView(path?: string, title?: string): void {
  const session = getOrCreateSession();
  const currentPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const currentTitle = title || (typeof document !== 'undefined' ? document.title : '');

  trackEvent('navigation', 'page_view', currentPath, undefined, {
    title: currentTitle,
  });

  updateSession({ pageViews: session.pageViews + 1 });
}

/**
 * Track agent view with details.
 */
export function trackAgentView(slug: string, name: string, category: string): void {
  trackEvent('agent', 'view_agent', slug, undefined, {
    name,
    category,
  });
}

/**
 * Track agent star.
 */
export function trackStar(slug: string, starred: boolean): void {
  trackEvent('agent', starred ? 'star_agent' : 'unstar_agent', slug);
}

/**
 * Track agent fork.
 */
export function trackFork(slug: string, sourceSlug?: string): void {
  trackEvent('agent', 'fork_agent', slug, undefined, {
    source: sourceSlug || '',
  });
}

/**
 * Track search query.
 */
export function trackSearch(query: string, resultCount: number, filters?: Record<string, string>): void {
  trackEvent('search', 'search', query, resultCount, filters);
}

/**
 * Track share action.
 */
export function trackShare(slug: string, platform: string): void {
  trackEvent('share', 'share_agent', slug, undefined, { platform });
}

/**
 * Track export action.
 */
export function trackExport(slug: string, format: string): void {
  trackEvent('export', 'export_agent', slug, undefined, { format });
}

/**
 * Track submit wizard progress.
 */
export function trackSubmitStep(step: number, stepName: string): void {
  trackEvent('submit', 'submit_step', stepName, step);
}

/**
 * Track error.
 */
export function trackError(message: string, source?: string): void {
  trackEvent('error', 'error', message, undefined, { source: source || 'unknown' });
}

// ============================================================================
// Scroll Depth Tracking
// ============================================================================

let scrollObserver: (() => void) | null = null;

/**
 * Start tracking scroll depth for the current page.
 */
export function trackScrollDepth(): void {
  if (typeof window === 'undefined') return;

  // Clean up previous observer
  if (scrollObserver) {
    scrollObserver();
    scrollObserver = null;
  }

  let maxScroll = 0;
  const milestones = new Set<number>();

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;

    const scrollPercent = Math.round((scrollTop / docHeight) * 100);
    maxScroll = Math.max(maxScroll, scrollPercent);

    // Track milestones (25%, 50%, 75%, 100%)
    for (const milestone of [25, 50, 75, 100]) {
      if (scrollPercent >= milestone && !milestones.has(milestone)) {
        milestones.add(milestone);
        trackEvent('interaction', 'click', `scroll_${milestone}`, milestone);
      }
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  scrollObserver = () => {
    window.removeEventListener('scroll', handleScroll);
    // Track final scroll depth on cleanup
    if (maxScroll > 0) {
      trackEvent('interaction', 'click', 'scroll_max', maxScroll);
    }
  };
}

// ============================================================================
// Funnel Tracking
// ============================================================================

const FUNNEL_KEY = 'agentdotmd-funnel';

/**
 * Track progress through a conversion funnel.
 */
export class FunnelTracker {
  private funnelId: string;
  private steps: FunnelStep[];

  constructor(funnelId: string, stepNames: string[]) {
    this.funnelId = funnelId;
    this.steps = stepNames.map(name => ({
      name,
      action: 'submit_step' as EventAction,
      completed: false,
    }));
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    try {
      const stored = sessionStorage.getItem(`${FUNNEL_KEY}-${this.funnelId}`);
      if (stored) {
        this.steps = JSON.parse(stored);
      }
    } catch {
      // Ignore
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(`${FUNNEL_KEY}-${this.funnelId}`, JSON.stringify(this.steps));
    } catch {
      // Ignore
    }
  }

  /**
   * Mark a step as completed.
   */
  completeStep(stepIndex: number): void {
    if (stepIndex >= 0 && stepIndex < this.steps.length) {
      this.steps[stepIndex].completed = true;
      this.steps[stepIndex].timestamp = Date.now();
      this.save();

      trackEvent('submit', 'submit_step', this.steps[stepIndex].name, stepIndex, {
        funnel: this.funnelId,
      });
    }
  }

  /**
   * Get the current step (first uncompleted).
   */
  getCurrentStep(): number {
    return this.steps.findIndex(s => !s.completed);
  }

  /**
   * Get completion percentage.
   */
  getProgress(): number {
    const completed = this.steps.filter(s => s.completed).length;
    return Math.round((completed / this.steps.length) * 100);
  }

  /**
   * Check if funnel is complete.
   */
  isComplete(): boolean {
    return this.steps.every(s => s.completed);
  }

  /**
   * Track funnel abandonment.
   */
  abandon(): void {
    const currentStep = this.getCurrentStep();
    trackEvent('submit', 'submit_abandon', this.funnelId, currentStep, {
      progress: this.getProgress(),
      lastStep: currentStep >= 0 ? this.steps[currentStep].name : 'none',
    });
  }

  /**
   * Reset the funnel.
   */
  reset(): void {
    for (const step of this.steps) {
      step.completed = false;
      step.timestamp = undefined;
    }
    this.save();
  }
}

// ============================================================================
// A/B Testing
// ============================================================================

const AB_TEST_KEY = 'agentdotmd-ab-tests';

/**
 * Get the assigned variant for an A/B test.
 * Assigns a variant on first access and persists it.
 */
export function getABVariant(testId: string, variants: string[]): string {
  if (typeof window === 'undefined' || variants.length === 0) {
    return variants[0] || 'control';
  }

  try {
    const stored = localStorage.getItem(AB_TEST_KEY);
    const tests: Record<string, ABTestVariant> = stored ? JSON.parse(stored) : {};

    if (tests[testId]) {
      // Check if variant is still valid
      if (variants.includes(tests[testId].variant)) {
        return tests[testId].variant;
      }
    }

    // Assign new variant (random, weighted equally)
    const variant = variants[Math.floor(Math.random() * variants.length)];
    tests[testId] = {
      testId,
      variant,
      assignedAt: Date.now(),
    };
    localStorage.setItem(AB_TEST_KEY, JSON.stringify(tests));

    trackEvent('interaction', 'click', `ab_assign_${testId}`, undefined, { variant });

    return variant;
  } catch {
    return variants[0] || 'control';
  }
}

// ============================================================================
// Performance Tracking
// ============================================================================

/**
 * Track page load performance metrics.
 */
export function trackPerformance(): void {
  if (typeof window === 'undefined' || !window.performance) return;

  // Wait for page to fully load
  window.addEventListener('load', () => {
    setTimeout(() => {
      const timing = performance.timing;
      if (!timing) return;

      const metrics = {
        dns: timing.domainLookupEnd - timing.domainLookupStart,
        tcp: timing.connectEnd - timing.connectStart,
        ttfb: timing.responseStart - timing.requestStart,
        domReady: timing.domContentLoadedEventEnd - timing.navigationStart,
        pageLoad: timing.loadEventEnd - timing.navigationStart,
        domInteractive: timing.domInteractive - timing.navigationStart,
      };

      trackEvent('navigation', 'page_view', 'performance', metrics.pageLoad, {
        dns: metrics.dns,
        tcp: metrics.tcp,
        ttfb: metrics.ttfb,
        domReady: metrics.domReady,
        domInteractive: metrics.domInteractive,
      });
    }, 100);
  });
}

// ============================================================================
// Analytics Summary
// ============================================================================

/**
 * Get a summary of analytics for the current session.
 */
export function getSessionSummary(): {
  session: SessionInfo;
  events: AnalyticsEvent[];
  duration: number;
} {
  const session = getOrCreateSession();
  const events = getEventQueue();
  const duration = Date.now() - session.startedAt;

  return { session, events, duration };
}

/**
 * Get event counts by category.
 */
export function getEventCounts(): Record<EventCategory, number> {
  const events = getEventQueue();
  const counts: Record<string, number> = {};

  for (const event of events) {
    counts[event.category] = (counts[event.category] || 0) + 1;
  }

  return counts as Record<EventCategory, number>;
}

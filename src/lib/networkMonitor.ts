export interface NetworkMonitorSnapshot {
  totalAppRequests: number;
  externalRequests: number;
  documentPayloadRequests: number;
  installed: boolean;
}

type Listener = (snapshot: NetworkMonitorSnapshot) => void;

const state: NetworkMonitorSnapshot = {
  totalAppRequests: 0,
  externalRequests: 0,
  documentPayloadRequests: 0,
  installed: false,
};

const listeners = new Set<Listener>();

function emit() {
  const copy = { ...state };
  listeners.forEach((fn) => fn(copy));
}

function isExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl, window.location.href);
    return parsed.origin !== window.location.origin;
  } catch {
    return false;
  }
}

export function installNetworkMonitor(): void {
  if (typeof window === 'undefined' || state.installed) return;
  state.installed = true;

  const origFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const urlStr =
      typeof input === 'string'
        ? input
        : input instanceof URL
        ? input.href
        : input.url;
    state.totalAppRequests++;
    if (isExternalUrl(urlStr)) {
      state.externalRequests++;
    }
    emit();
    return origFetch(input, init);
  };

  const origOpen = window.XMLHttpRequest.prototype.open;
  window.XMLHttpRequest.prototype.open = function (
    method: string,
    url: string | URL,
    async?: boolean,
    username?: string | null,
    password?: string | null
  ) {
    (this as XMLHttpRequest & { __hidexUrl?: string }).__hidexUrl = String(url);
    return origOpen.call(this, method, url, async ?? true, username, password);
  };

  const origSend = window.XMLHttpRequest.prototype.send;
  window.XMLHttpRequest.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
    const urlStr = (this as XMLHttpRequest & { __hidexUrl?: string }).__hidexUrl ?? '';
    state.totalAppRequests++;
    if (isExternalUrl(urlStr)) {
      state.externalRequests++;
    }
    emit();
    return origSend.call(this, body);
  };

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const origBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      state.totalAppRequests++;
      if (isExternalUrl(String(url))) {
        state.externalRequests++;
      }
      emit();
      return origBeacon(url, data);
    };
  }
}

export function getNetworkSnapshot(): NetworkMonitorSnapshot {
  return { ...state };
}

export function subscribeNetworkMonitor(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...state });
  return () => {
    listeners.delete(listener);
  };
}

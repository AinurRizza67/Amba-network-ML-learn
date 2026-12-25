const BLOCKED_GLOBALS = [
  'XMLHttpRequest',
  'WebSocket',
  'WebSocketStream',
  'WebTransport',
  'EventSource',
  'BroadcastChannel',
  'Worker',
  'indexedDB',
  'caches',
  'importScripts',
];

function lock(name: string, value: unknown): void {
  let owner: object | null = self;
  while (owner) {
    if (Object.prototype.hasOwnProperty.call(owner, name)) {
      Reflect.deleteProperty(owner, name);
    }
    owner = Object.getPrototypeOf(owner);
  }
  Object.defineProperty(self, name, { value, writable: false, configurable: false });
}

export function restrictWorker(allowedBase: string): void {
  const originalFetch = self.fetch.bind(self);
  const guardedFetch = (input: RequestInfo | URL): Promise<Response> => {
    const address = input instanceof Request ? input.url : String(input);
    const url = new URL(address, allowedBase);
    if (!url.href.startsWith(allowedBase)) {
      return Promise.reject(new TypeError('Network access is disabled in this lab'));
    }
    return originalFetch(url.href, { method: 'GET', credentials: 'omit' });
  };
  lock('fetch', guardedFetch);
  BLOCKED_GLOBALS.forEach((name) => lock(name, undefined));
}

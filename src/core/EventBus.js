/** Minimal pub/sub. The engine emits gameplay events; systems and UI subscribe. Keeps the engine and the systems decoupled. */
export class EventBus {
  #handlers = new Map();
  /** @returns {() => void} unsubscribe */
  on(event, fn) {
    if (!this.#handlers.has(event)) this.#handlers.set(event, new Set());
    this.#handlers.get(event).add(fn);
    return () => this.off(event, fn);
  }
  once(event, fn) {
    const off = this.on(event, p => { off(); fn(p); });
    return off;
  }
  off(event, fn) { this.#handlers.get(event)?.delete(fn); }
  emit(event, payload) {
    for (const fn of [...(this.#handlers.get(event) ?? [])]) {
      try { fn(payload); } catch (e) { console.error(`[bus] handler for "${event}" threw`, e); }
    }
  }
  clear() { this.#handlers.clear(); }
}
export const bus = new EventBus();

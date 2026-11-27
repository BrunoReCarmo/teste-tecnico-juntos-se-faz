export interface DomainEvent<TPayload = unknown> {
  readonly type: string;
  readonly occurredAt: string;
  readonly payload: TPayload;
}

export type DomainEventHandler<TPayload = unknown> = (event: DomainEvent<TPayload>) => void | Promise<void>;

/** Port for publishing and subscribing to domain events. */
export interface DomainEventBus {
  publish<TPayload>(type: string, payload: TPayload): Promise<void>;
  subscribe<TPayload>(type: string, handler: DomainEventHandler<TPayload>): () => void;
}

export class InMemoryEventBus implements DomainEventBus {
  private readonly handlers = new Map<string, Set<DomainEventHandler>>();

  async publish<TPayload>(type: string, payload: TPayload): Promise<void> {
    const event: DomainEvent<TPayload> = {
      type,
      occurredAt: new Date().toISOString(),
      payload,
    };
    const listeners = this.handlers.get(type);
    if (listeners === undefined || listeners.size === 0) {
      return;
    }
    await Promise.all(Array.from(listeners).map((handler) => handler(event)));
  }

  subscribe<TPayload>(type: string, handler: DomainEventHandler<TPayload>): () => void {
    const set = this.handlers.get(type) ?? new Set<DomainEventHandler>();
    const wrapped = handler as DomainEventHandler;
    set.add(wrapped);
    this.handlers.set(type, set);
    return () => {
      set.delete(wrapped);
    };
  }
}

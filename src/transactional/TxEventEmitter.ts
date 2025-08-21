import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AsyncLocalStorage } from 'async_hooks';

type EventParams = Parameters<EventEmitter2['emit']>;
type TxEventStatus = 'RESERVED' | 'EMITTED' | 'DONE';

class TxEvent<T = unknown> {
  readonly eventName: EventParams[0];
  readonly args: any[];
  private _status: TxEventStatus = 'RESERVED';

  private readonly promise: Promise<T>;
  private resolve!: (value: T) => void;

  private constructor(params: EventParams) {
    const [eventName, ...args] = params;
    this.eventName = eventName;
    this.args = args;
    this.promise = new Promise((resolve) => (this.resolve = resolve));
  }

  static create<V = unknown>(params: EventParams) {
    return new TxEvent<V>(params);
  }

  get status() {
    return this._status;
  }

  async wait() {
    return this.promise;
  }

  async emit(eventEmitter: EventEmitter2) {
    const promise = eventEmitter
      .emitAsync(this.eventName, this.args)
      .then((result) => this.done(result as T));
    this._status = 'EMITTED';
    return promise;
  }

  private done(result: T) {
    this._status = 'DONE';
    this.resolve(result);
  }
}

@Injectable()
export class TxEventEmitter {
  private readonly storage = new AsyncLocalStorage<TxEvent<any>[]>();

  constructor(private readonly eventEmitter: EventEmitter2) {
    TxEventEmitterSingleton.setSingleton(this);
  }

  reserve<T = unknown>(...params: EventParams) {
    const event = TxEvent.create<T>(params);
    this.currentEventQueue().push(event);
    return event;
  }

  onTxSuccess() {
    this.currentEventQueue().forEach((event) => {
      void event.emit(this.eventEmitter);
    });
  }

  onTxFailed() {
    console.log('Transaction failed');
  }

  private currentEventQueue() {
    const events = this.storage.getStore();

    if (!events) {
      throw new Error('No transaction event queue found');
    }

    return events;
  }

  async runWithEventQueue(callback: () => Promise<unknown>) {
    return this.storage.run([], callback);
  }
}

export class TxEventEmitterSingleton {
  private static txEventEmitter: TxEventEmitter;

  static setSingleton(txEventEmitter: TxEventEmitter) {
    if (this.txEventEmitter) {
      throw new Error('TxEventEmitter is already initialized');
    }
    this.txEventEmitter = txEventEmitter;
  }

  static singleton() {
    if (!this.txEventEmitter) {
      throw new Error('TxEventEmitter is not initialized');
    }
    return this.txEventEmitter;
  }
}

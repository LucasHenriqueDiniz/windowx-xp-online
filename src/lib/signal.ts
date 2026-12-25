import { useSyncExternalStore } from "react";

/** Valor observável, do menor tamanho que serve. */
export class Signal<T> {
  private listeners = new Set<(value: T) => void>();

  constructor(private value: T) {}

  get = () => this.value;

  set(value: T) {
    if (Object.is(value, this.value)) return;
    this.value = value;
    for (const l of [...this.listeners]) l(value);
  }

  subscribe = (listener: (value: T) => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
}

export const useSignal = <T,>(signal: Signal<T>) => useSyncExternalStore(signal.subscribe, signal.get, signal.get);

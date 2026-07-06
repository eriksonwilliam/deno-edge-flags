import type { FlagRepository } from "../application/ports.ts";
import type { FeatureFlag } from "../domain/feature_flag.ts";

/** Adapter de persistencia em memoria. */
export class InMemoryFlagRepository implements FlagRepository {
  #store = new Map<string, FeatureFlag>();

  save(flag: FeatureFlag): void {
    this.#store.set(flag.key, flag);
  }

  findByKey(key: string): FeatureFlag | undefined {
    return this.#store.get(key);
  }

  findAll(): FeatureFlag[] {
    return [...this.#store.values()];
  }

  deleteByKey(key: string): boolean {
    return this.#store.delete(key);
  }
}

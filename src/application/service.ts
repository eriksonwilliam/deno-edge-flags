import { FeatureFlag } from "../domain/feature_flag.ts";
import { FlagNotFoundError } from "../domain/errors.ts";
import type { FlagRepository } from "./ports.ts";

/** Casos de uso das feature flags. Depende apenas do port FlagRepository. */
export class FlagService {
  constructor(private readonly repository: FlagRepository) {}

  create(key: string, enabled: boolean, rolloutPercentage: number): FeatureFlag {
    const flag = FeatureFlag.create(key, enabled, rolloutPercentage);
    this.repository.save(flag);
    return flag;
  }

  list(): FeatureFlag[] {
    return this.repository.findAll();
  }

  get(key: string): FeatureFlag {
    const flag = this.repository.findByKey(key);
    if (!flag) {
      throw new FlagNotFoundError(key);
    }
    return flag;
  }

  update(key: string, enabled: boolean, rolloutPercentage: number): FeatureFlag {
    const flag = this.get(key);
    flag.update(enabled, rolloutPercentage);
    this.repository.save(flag);
    return flag;
  }

  remove(key: string): void {
    if (!this.repository.deleteByKey(key)) {
      throw new FlagNotFoundError(key);
    }
  }

  evaluate(key: string, subject: string): boolean {
    return this.get(key).evaluate(subject);
  }
}

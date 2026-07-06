import type { FeatureFlag } from "../domain/feature_flag.ts";

/** Port de saida para persistencia de flags. */
export interface FlagRepository {
  save(flag: FeatureFlag): void;
  findByKey(key: string): FeatureFlag | undefined;
  findAll(): FeatureFlag[];
  deleteByKey(key: string): boolean;
}

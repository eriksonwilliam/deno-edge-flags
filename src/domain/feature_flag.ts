import { ValidationError } from "./errors.ts";

const KEY_PATTERN = /^[a-zA-Z0-9._-]+$/;

/**
 * Aggregate root. Uma feature flag com rollout percentual deterministico:
 * o mesmo `subject` sempre recebe o mesmo resultado para um dado percentual.
 */
export class FeatureFlag {
  private constructor(
    public readonly key: string,
    private _enabled: boolean,
    private _rolloutPercentage: number,
  ) {}

  static create(key: string, enabled: boolean, rolloutPercentage: number): FeatureFlag {
    const normalizedKey = normalizeKey(key);
    validateRollout(rolloutPercentage);
    return new FeatureFlag(normalizedKey, enabled, rolloutPercentage);
  }

  get enabled(): boolean {
    return this._enabled;
  }

  get rolloutPercentage(): number {
    return this._rolloutPercentage;
  }

  update(enabled: boolean, rolloutPercentage: number): void {
    validateRollout(rolloutPercentage);
    this._enabled = enabled;
    this._rolloutPercentage = rolloutPercentage;
  }

  /** Decide se a flag esta ativa para um determinado subject (ex.: id de usuario). */
  evaluate(subject: string): boolean {
    return this._enabled && hashToPercent(`${this.key}:${subject}`) < this._rolloutPercentage;
  }
}

function normalizeKey(key: string): string {
  const normalized = key.trim();
  if (normalized.length === 0 || !KEY_PATTERN.test(normalized)) {
    throw new ValidationError("chave da flag invalida (use letras, numeros, . _ -)");
  }
  return normalized;
}

function validateRollout(value: number): void {
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    throw new ValidationError("rolloutPercentage deve ser um inteiro entre 0 e 100");
  }
}

/** FNV-1a 32 bits, reduzido a 0..99. Deterministico e estavel. */
function hashToPercent(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % 100;
}

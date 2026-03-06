import {
  SyrupParams,
  SyrupStrength,
  BrineParams,
  BrineResult,
  VinegarParams,
  VinegarResult,
} from "./types.js";

/** Result of syrup ratio calculations for fruit preservation. */
export interface SyrupResult {
  /** Amount of granulated sugar needed in cups */
  readonly sugarCups: number;
  /** Amount of water needed in cups */
  readonly waterCups: number;
  /** Total syrup volume produced in cups (approximately equal to fruit volume) */
  readonly totalVolumeCups: number;
  /** Sugar concentration as percentage (e.g., 10 for 10%) */
  readonly concentrationPercent: number;
}

/** USDA syrup strength concentrations by percentage. */
const SYRUP_CONCENTRATIONS: Record<SyrupStrength, number> = {
  [SyrupStrength.Light]: 10,
  [SyrupStrength.Medium]: 20,
  [SyrupStrength.Heavy]: 30,
  [SyrupStrength.ExtraHeavy]: 40,
} as const;

/**
 * Calculate sugar-to-water ratios for fruit syrup.
 * Computes ingredients needed to cover fruit volume at specified strength per USDA guidelines.
 * 
 * @param params - Syrup calculation parameters
 * @returns Calculated sugar and water amounts in cups
 * @throws {RangeError} If fruit volume is not positive
 * @throws {Error} If syrup strength is invalid
 * @example
 * const result = calculateSyrupRatio({
 *   strength: SyrupStrength.Medium,
 *   fruitVolumeCups: 4
 * });
 * // result: { sugarCups: 0.8, waterCups: 3.2, totalVolumeCups: 4, concentrationPercent: 20 }
 */
export function calculateSyrupRatio(params: SyrupParams): SyrupResult {
  if (params.fruitVolumeCups <= 0) {
    throw new RangeError(`Fruit volume must be positive, got ${params.fruitVolumeCups}`);
  }

  const concentration = SYRUP_CONCENTRATIONS[params.strength];
  if (concentration === undefined) {
    throw new Error(`Invalid syrup strength: ${String(params.strength)}`);
  }

  const ratio = concentration / 100;
  const sugarCups = Number((params.fruitVolumeCups * ratio).toFixed(3));
  const waterCups = Number((params.fruitVolumeCups * (1 - ratio)).toFixed(3));

  return {
    sugarCups,
    waterCups,
    totalVolumeCups: params.fruitVolumeCups,
    concentrationPercent: concentration,
  } satisfies SyrupResult;
}

/**
 * Calculate salt brine ratios for pickling or preserving.
 * Converts percentage concentration to volume measurements using standard density approximations.
 * 
 * @param params - Brine calculation parameters
 * @returns Calculated salt volume in cups and actual concentration achieved
 * @throws {RangeError} If salt percentage is negative or water volume is not positive
 * @example
 * const result = calculateBrineRatio({
 *   saltPercentage: 2.5,
 *   waterVolumeCups: 4
 * });
 * // result: { saltCups: ~0.1, waterCups: 4, totalVolumeCups: ~4.1, concentrationPercent: ~2.44 }
 */
export function calculateBrineRatio(params: BrineParams): BrineResult {
  if (params.saltPercentage < 0) {
    throw new RangeError(`Salt percentage cannot be negative, got ${params.saltPercentage}`);
  }
  if (params.waterVolumeCups <= 0) {
    throw new RangeError(`Water volume must be positive, got ${params.waterVolumeCups}`);
  }

  const saltCups = Number(((params.saltPercentage / 100) * params.waterVolumeCups).toFixed(3));
  const totalVolumeCups = Number((params.waterVolumeCups + saltCups).toFixed(3));
  const concentrationPercent = Number(((saltCups / totalVolumeCups) * 100).toFixed(2));

  return {
    saltCups,
    waterCups: params.waterVolumeCups,
    totalVolumeCups,
    concentrationPercent,
  } satisfies BrineResult;
}

/**
 * Calculate vinegar-to-water ratios for safe acidification.
 * Ensures minimum 5% acidity for water bath canning safety (pH below 4.6).
 * Uses dilution formula: (target / available) * total = vinegar volume.
 * 
 * @param params - Vinegar calculation parameters
 * @returns Calculated vinegar and water amounts achieving target acidity
 * @throws {RangeError} If target acidity is below 5%, exceeds available acidity, or volume is invalid
 * @example
 * const result = calculateVinegarRatio({
 *   targetAcidityPercent: 5,
 *   availableAcidityPercent: 5,
 *   totalVolumeCups: 2
 * });
 * // result: { vinegarCups: 2, waterCups: 0, totalVolumeCups: 2, finalAcidityPercent: 5 }
 */
export function calculateVinegarRatio(params: VinegarParams): VinegarResult {
  if (params.totalVolumeCups <= 0) {
    throw new RangeError(`Total volume must be positive, got ${params.totalVolumeCups}`);
  }
  if (params.availableAcidityPercent <= 0) {
    throw new RangeError(`Available acidity must be positive, got ${params.availableAcidityPercent}`);
  }
  if (params.targetAcidityPercent < 5) {
    throw new RangeError(
      `Target acidity must be at least 5% for safe canning (pH < 4.6), got ${params.targetAcidityPercent}%`
    );
  }
  if (params.targetAcidityPercent > params.availableAcidityPercent) {
    throw new RangeError(
      `Target acidity (${params.targetAcidityPercent}%) cannot exceed available acidity (${params.availableAcidityPercent}%)`
    );
  }

  const vinegarCups = Number(
    ((params.targetAcidityPercent / params.availableAcidityPercent) * params.totalVolumeCups).toFixed(3)
  );
  const waterCups = Number((params.totalVolumeCups - vinegarCups).toFixed(3));

  return {
    vinegarCups,
    waterCups,
    totalVolumeCups: params.totalVolumeCups,
    finalAcidityPercent: params.targetAcidityPercent,
  } satisfies VinegarResult;
}
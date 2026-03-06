/**
 * Sugar syrup strength levels for fruit canning.
 * Standard USDA ratios by volume:
 * - Light: 1 part sugar to 4 parts water
 * - Medium: 1 part sugar to 2 parts water
 * - Heavy: 1 part sugar to 1 part water
 * - ExtraHeavy: 2 parts sugar to 1 part water
 */
export enum SyrupStrength {
  Light = "light",
  Medium = "medium",
  Heavy = "heavy",
  ExtraHeavy = "extraHeavy",
}

/**
 * Food preservation processing methods.
 */
export enum ProcessingMethod {
  /** Boiling water bath canning for high-acid foods */
  WaterBath = "waterBath",
  /** Pressure canning for low-acid foods */
  Pressure = "pressure",
}

/**
 * Food categories for canning with specific processing requirements.
 */
export enum FoodType {
  Fruit = "fruit",
  Vegetable = "vegetable",
  Meat = "meat",
  Pickle = "pickle",
  Tomato = "tomato",
  Jam = "jam",
  Jelly = "jelly",
}

/** Parameters for calculating sugar syrup ratios. */
export interface SyrupParams {
  /** Desired syrup strength level */
  readonly strength: SyrupStrength;
  /** Volume of fruit to be covered, in cups */
  readonly fruitVolumeCups: number;
}

/** Parameters for calculating brine (salt solution) concentrations. */
export interface BrineParams {
  /** Desired salt concentration by percentage (e.g., 2.5 for 2.5%) */
  readonly saltPercentage: number;
  /** Volume of water in cups */
  readonly waterVolumeCups: number;
}

/** Parameters for calculating vinegar solution dilutions. */
export interface VinegarParams {
  /** Target acidity percentage for final solution (typically 5) */
  readonly targetAcidityPercent: number;
  /** Acidity percentage of available vinegar (e.g., 5, 6, 7) */
  readonly availableAcidityPercent: number;
  /** Desired total volume of finished solution in cups */
  readonly totalVolumeCups: number;
}

/** Parameters for determining safe processing times. */
export interface ProcessingTimeParams {
  /** Type of food being preserved */
  readonly foodType: FoodType;
  /** Canning method to be used */
  readonly method: ProcessingMethod;
  /** Jar size in fluid ounces */
  readonly jarSizeOunces: number;
  /** Altitude above sea level in feet */
  readonly altitudeFeet: number;
}

/** Parameters for altitude-based time adjustments. */
export interface AltitudeParams {
  /** Altitude above sea level in feet */
  readonly altitudeFeet: number;
  /** Base processing time at sea level in minutes */
  readonly baseTimeMinutes: number;
  /** Canning method (adjustment differs by method) */
  readonly method: ProcessingMethod;
}

/** Result of brine concentration calculation. */
export interface BrineResult {
  /** Amount of salt needed in cups */
  readonly saltCups: number;
  /** Amount of water in cups */
  readonly waterCups: number;
  /** Total solution volume in cups */
  readonly totalVolumeCups: number;
  /** Actual salt concentration percentage */
  readonly concentrationPercent: number;
}

/** Result of vinegar dilution calculation. */
export interface VinegarResult {
  /** Amount of vinegar needed in cups */
  readonly vinegarCups: number;
  /** Amount of water needed in cups */
  readonly waterCups: number;
  /** Total solution volume in cups */
  readonly totalVolumeCups: number;
  /** Final acidity percentage achieved */
  readonly finalAcidityPercent: number;
}

/** Result of processing time calculation with altitude adjustment. */
export interface ProcessingTimeResult {
  /** Base processing time at sea level in minutes */
  readonly baseTimeMinutes: number;
  /** Adjusted processing time for altitude in minutes */
  readonly adjustedTimeMinutes: number;
  /** Additional minutes added due to altitude adjustment */
  readonly altitudeAdjustmentMinutes: number;
}

/** Details of altitude-based adjustments for canning operations. */
export interface AltitudeAdjustment {
  /** Altitude in feet above sea level */
  readonly altitudeFeet: number;
  /** Multiplier applied to base time (e.g., 1.05 for 5% increase) */
  readonly timeMultiplier: number;
  /** Additional minutes for water bath canning at this altitude */
  readonly additionalMinutes: number;
  /** Additional pressure required for pressure canning in PSI (if applicable) */
  readonly pressureAdjustmentPsi?: number;
}

/** Result of unit conversion operations. */
export interface UnitConversionResult {
  /** Original numeric value */
  readonly originalValue: number;
  /** Original unit of measurement */
  readonly originalUnit: string;
  /** Converted numeric value */
  readonly convertedValue: number;
  /** Target unit of measurement */
  readonly convertedUnit: string;
}
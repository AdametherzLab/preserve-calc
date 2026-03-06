import {
  FoodType,
  ProcessingMethod,
  ProcessingTimeParams,
  ProcessingTimeResult,
  AltitudeParams,
  AltitudeAdjustment,
  UnitConversionResult,
} from "./types.js";

/** Supported volume units for precise canning measurements */
export type VolumeUnit = "cups" | "liters" | "milliliters" | "fluidOunces";

/** Conversion factors to milliliters (base unit) */
const ML_PER_UNIT = {
  cups: 236.5882365,
  liters: 1000,
  milliliters: 1,
  fluidOunces: 29.5735296,
} as const satisfies Record<VolumeUnit, number>;

/** USDA altitude adjustment bands for canning safety */
const ALTITUDE_BANDS = [
  { maxFt: 1000, additionalMin: 0, psiBoost: 0 },
  { maxFt: 3000, additionalMin: 5, psiBoost: 1 },
  { maxFt: 6000, additionalMin: 10, psiBoost: 2 },
  { maxFt: 8000, additionalMin: 15, psiBoost: 3 },
  { maxFt: 10000, additionalMin: 20, psiBoost: 4 },
] as const;

/** USDA Complete Guide processing times (minutes) and base PSI */
const PROCESSING_DB: Record<string, { readonly minutes: number; readonly basePsi: number | null }> = {
  "fruit|waterBath|8": { minutes: 10, basePsi: null },
  "fruit|waterBath|16": { minutes: 15, basePsi: null },
  "fruit|waterBath|32": { minutes: 20, basePsi: null },
  "tomato|waterBath|8": { minutes: 35, basePsi: null },
  "tomato|waterBath|16": { minutes: 40, basePsi: null },
  "tomato|waterBath|32": { minutes: 45, basePsi: null },
  "pickle|waterBath|8": { minutes: 10, basePsi: null },
  "pickle|waterBath|16": { minutes: 15, basePsi: null },
  "jam|waterBath|8": { minutes: 5, basePsi: null },
  "jelly|waterBath|8": { minutes: 5, basePsi: null },
  "vegetable|pressure|16": { minutes: 25, basePsi: 11 },
  "vegetable|pressure|32": { minutes: 30, basePsi: 11 },
  "meat|pressure|16": { minutes: 75, basePsi: 11 },
  "meat|pressure|32": { minutes: 90, basePsi: 11 },
} as const;

/**
 * Convert volume between standard canning units.
 * @param value - Numeric quantity to convert (must be non-negative)
 * @param fromUnit - Source unit of measurement
 * @param toUnit - Target unit of measurement
 * @returns Conversion result with precision to 4 decimal places
 * @throws {RangeError} If value is negative
 * @throws {Error} If units are not supported volume units
 * @example
 * const result = convertVolume(2, "cups", "milliliters");
 * // result.convertedValue ≈ 473.1765
 */
export function convertVolume(
  value: number,
  fromUnit: VolumeUnit,
  toUnit: VolumeUnit
): UnitConversionResult {
  if (value < 0) {
    throw new RangeError(`Volume cannot be negative: ${value}`);
  }
  if (!(fromUnit in ML_PER_UNIT) || !(toUnit in ML_PER_UNIT)) {
    const supported = Object.keys(ML_PER_UNIT).join(", ");
    throw new Error(`Invalid unit. Supported: ${supported}`);
  }

  const milliliters = value * ML_PER_UNIT[fromUnit];
  const converted = milliliters / ML_PER_UNIT[toUnit];

  return {
    originalValue: value,
    originalUnit: fromUnit,
    convertedValue: Number(converted.toFixed(4)),
    convertedUnit: toUnit,
  };
}

/**
 * Calculate altitude adjustments for safe canning per USDA guidelines.
 * Water bath: adds minutes based on altitude bands.
 * Pressure: increases PSI; adds 5% time buffer above 6000ft.
 * @param params - Altitude, base time, and processing method
 * @returns Adjustment multipliers and absolute additions
 * @throws {RangeError} If altitude is negative or exceeds 10000ft, or if base time is non-positive
 * @example
 * const adjustment = calculateAltitudeAdjustment({
 *   altitudeFeet: 4500,
 *   baseTimeMinutes: 25,
 *   method: ProcessingMethod.Pressure
 * });
 * // adjustment.pressureAdjustmentPsi === 2
 */
export function calculateAltitudeAdjustment(
  params: AltitudeParams
): AltitudeAdjustment {
  const { altitudeFeet, baseTimeMinutes, method } = params;

  if (altitudeFeet < 0) {
    throw new RangeError(`Altitude must be non-negative: ${altitudeFeet}ft`);
  }
  if (altitudeFeet > 10000) {
    throw new RangeError(`Altitude ${altitudeFeet}ft exceeds safe processing limit (10000ft)`);
  }
  if (baseTimeMinutes <= 0) {
    throw new RangeError(`Base processing time must be positive: ${baseTimeMinutes}min`);
  }

  const band = ALTITUDE_BANDS.find((b) => altitudeFeet <= b.maxFt) ?? ALTITUDE_BANDS[ALTITUDE_BANDS.length - 1];

  let timeMultiplier = 1;
  let additionalMinutes = 0;
  let pressureAdjustmentPsi: number | undefined;

  if (method === ProcessingMethod.WaterBath) {
    additionalMinutes = band.additionalMin;
    timeMultiplier = Number(
      ((baseTimeMinutes + additionalMinutes) / baseTimeMinutes).toFixed(3)
    );
  } else if (method === ProcessingMethod.Pressure) {
    pressureAdjustmentPsi = band.psiBoost;
    // Conservative: 5% time increase for high-altitude pressure canning
    if (altitudeFeet > 6000) {
      additionalMinutes = Math.ceil(baseTimeMinutes * 0.05);
      timeMultiplier = 1.05;
    }
  }

  return {
    altitudeFeet,
    timeMultiplier,
    additionalMinutes,
    pressureAdjustmentPsi,
  };
}

/**
 * Lookup USDA processing times and apply altitude adjustments.
 * Validates that low-acid foods use pressure canning and high-acid foods use water bath.
 * @param params - Food type, method, jar size, and altitude
 * @returns Base time at sea level and altitude-adjusted time
 * @throws {Error} If no processing time exists for the combination, or if method mismatches food acidity
 * @throws {RangeError} If jar size is non-positive or altitude invalid
 * @example
 * const result = getProcessingTime({
 *   foodType: FoodType.Vegetable,
 *   method: ProcessingMethod.Pressure,
 *   jarSizeOunces: 16,
 *   altitudeFeet: 2500
 * });
 * // result.adjustedTimeMinutes === 30 (25 base + 5 altitude)
 */
export function getProcessingTime(
  params: ProcessingTimeParams
): ProcessingTimeResult {
  const { foodType, method, jarSizeOunces, altitudeFeet } = params;

  if (jarSizeOunces <= 0) {
    throw new RangeError(`Jar size must be positive: ${jarSizeOunces}oz`);
  }

  const lookupKey = `${foodType}|${method}|${jarSizeOunces}` as const;
  const entry = PROCESSING_DB[lookupKey];

  if (!entry) {
    const validKeys = Object.keys(PROCESSING_DB);
    throw new Error(
      `No USDA processing time for ${foodType}/${method}/${jarSizeOunces}oz. ` +
      `Valid combinations: ${validKeys.map((k) => k.replace(/\|/g, "/")).join(", ")}`
    );
  }

  if (entry.basePsi === null && method === ProcessingMethod.Pressure) {
    throw new Error(
      `${foodType} is high-acid and must use water bath canning, not pressure`
    );
  }
  if (entry.basePsi !== null && method === ProcessingMethod.WaterBath) {
    throw new Error(
      `${foodType} is low-acid and requires pressure canning for botulism safety`
    );
  }

  const adjustment = calculateAltitudeAdjustment({
    altitudeFeet,
    baseTimeMinutes: entry.minutes,
    method,
  });

  return {
    baseTimeMinutes: entry.minutes,
    adjustedTimeMinutes: entry.minutes + adjustment.additionalMinutes,
    altitudeAdjustmentMinutes: adjustment.additionalMinutes,
  };
}
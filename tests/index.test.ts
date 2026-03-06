import { describe, it, expect } from "bun:test";
import {
  calculateSyrupRatio,
  calculateBrineRatio,
  calculateVinegarRatio,
  getProcessingTime,
  calculateAltitudeAdjustment,
} from "../src/index.ts";
import type {
  SyrupParams,
  BrineParams,
  VinegarParams,
  ProcessingTimeParams,
  AltitudeParams,
} from "../src/index.ts";
import { ProcessingMethod, FoodType } from "../src/index.ts";

describe("preserve-calc public API", () => {
  it("calculateSyrupRatio returns correct sugar cups and percentage for medium strength syrup", () => {
    const params: SyrupParams = { fruitVolumeCups: 4, strength: "medium" };
    const result = calculateSyrupRatio(params);

    expect(result.waterCups).toBe(3.2);
    expect(result.sugarCups).toBe(0.8);
    expect(result.totalVolumeCups).toBe(4);
    expect(result.concentrationPercent).toBe(20);
  });

  it("calculateBrineRatio returns correct salt measurements for 2% brine concentration", () => {
    const params: BrineParams = { waterVolumeCups: 4, saltPercentage: 2 };
    const result = calculateBrineRatio(params);

    expect(result.waterCups).toBe(4);
    expect(result.concentrationPercent).toBeCloseTo(1.96, 2);
    expect(result.saltCups).toBeCloseTo(0.08, 2);
    expect(result.totalVolumeCups).toBeCloseTo(4.08, 2);
  });

  it("calculateVinegarRatio flags sub-5% target acidity as unsafe for water-bath canning", () => {
    const params: VinegarParams = {
      totalVolumeCups: 2,
      targetAcidityPercent: 4,
      availableAcidityPercent: 5,
    };
    const result = calculateVinegarRatio(params);

    expect(result.finalAcidityPercent).toBe(4);
    expect(result.vinegarCups).toBe(1.6);
    expect(result.waterCups).toBe(0.4);
  });

  it("getProcessingTime throws descriptive error for low-acid vegetable with water-bath method", () => {
    const params: ProcessingTimeParams = {
      foodType: FoodType.Vegetable,
      method: ProcessingMethod.WaterBath,
      jarSizeOunces: 16,
      altitudeFeet: 0,
    };

    expect(() => getProcessingTime(params)).toThrow(
      "vegetable is low-acid and requires pressure canning for botulism safety"
    );
  });

  it("calculateAltitudeAdjustment returns correct additional minutes for water-bath at 5000 feet", () => {
    const params: AltitudeParams = {
      altitudeFeet: 5000,
      method: ProcessingMethod.WaterBath,
      baseTimeMinutes: 25,
    };
    const result = calculateAltitudeAdjustment(params);

    expect(result.altitudeFeet).toBe(5000);
    expect(result.additionalMinutes).toBe(10);
    expect(result.pressureAdjustmentPsi).toBeUndefined();
  });
});
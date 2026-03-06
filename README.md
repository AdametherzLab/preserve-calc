[![CI](https://github.com/AdametherzLab/preserve-calc/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/preserve-calc/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

# preserve-calc 🥫

TypeScript food preservation calculator that handles the USDA math so you can focus on filling mason jars. Calculate sugar syrups, pickling brines, vinegar ratios, and safe processing times with altitude adjustments baked in.

## Features

- ✅ **Smart Ratio Calculations** — Sugar syrups (Light to Extra Heavy), salt brines, and acidified vinegar blends with built-in safety guards
- ✅ **Altitude Intelligence** — Automatic time and pressure adjustments for water bath and pressure canning from sea level to 10,000 feet
- ✅ **USDA Safety Compliance** — Enforces 5% acidity minimums and validates processing methods for low-acid vs high-acid foods
- ✅ **Zero-Dependency & Fast** — Pure TypeScript with ESM-only output, runs on Node.js 20+ and Bun
- ✅ **Kitchen-Proof Types** — Exhaustive error handling when you accidentally request negative cups or 200% salt concentrations

## Installation

```bash
npm install @adametherzlab/preserve-calc
# or
bun add @adametherzlab/preserve-calc
```

## Quick Start

```typescript
import { 
  calculateSyrupRatio, 
  SyrupStrength, 
  getProcessingTime, 
  FoodType, 
  ProcessingMethod 
} from '@adametherzlab/preserve-calc';

// Medium syrup for 6 cups of sliced peaches
const syrup = calculateSyrupRatio({
  strength: SyrupStrength.Medium,
  fruitVolumeCups: 6
});
console.log(`Mix ${syrup.sugarCups.toFixed(2)} cups sugar with ${syrup.waterCups.toFixed(2)} cups water`);

// Processing time for peach jam at 5,000 feet elevation
const processing = getProcessingTime({
  foodType: FoodType.Fruit,
  method: ProcessingMethod.WaterBath,
  jarSizeOunces: 8,
  altitudeFeet: 5000
});
console.log(`Process jars for ${processing.adjustedTimeMinutes} minutes`);
```

## API Reference

### Calculator Functions

| Function | Parameters | Return Type | Description |
|----------|-----------|-------------|-------------|
| `calculateSyrupRatio` | `SyrupParams` | `SyrupResult` | Calculates sugar-to-water ratios (1:4 to 2:1) for fruit canning syrups |
| `calculateBrineRatio` | `BrineParams` | `BrineResult` | Converts salt percentage to volume measurements for pickling |
| `calculateVinegarRatio` | `VinegarParams` | `VinegarResult` | Computes vinegar dilution to achieve target acidity safely |

### Utility Functions

| Function | Parameters | Return Type | Description |
|----------|-----------|-------------|-------------|
| `convertVolume` | `(value: number, fromUnit: VolumeUnit, toUnit: VolumeUnit)` | `UnitConversionResult` | Converts between cups, milliliters, tablespoons, and liters |
| `calculateAltitudeAdjustment` | `AltitudeParams` | `AltitudeAdjustment` | Returns time additions and PSI adjustments for elevation |
| `getProcessingTime` | `ProcessingTimeParams` | `ProcessingTimeResult` | USDA processing times with automatic altitude correction |

### Types & Enums

```typescript
enum SyrupStrength { Light, Medium, Heavy, ExtraHeavy }
enum ProcessingMethod { WaterBath, Pressure }
enum FoodType { Fruit, Vegetable, Meat, Seafood, Pickle }
type VolumeUnit = "cups" | "milliliters" | "tablespoons" | "teaspoons" | "liters" | "fluid_ounces";

interface SyrupParams { strength: SyrupStrength; fruitVolumeCups: number; }
interface BrineParams { saltPercentage: number; waterVolumeCups: number; }
interface VinegarParams { targetAcidityPercent: number; availableAcidityPercent: number; totalVolumeCups: number; }
```

## USDA Safety Guidelines 🛡️

### The 5% Acidity Rule
### Altitude Adjustment Necessity
- **Water Bath Canning**: Add 5 minutes per 1,000 feet above 1,000 feet sea level
- **Pressure Canning**: Increase pressure by 1 PSI per 2,000 feet above 2,000 feet, plus a 5% time buffer above 6,000 feet

Always use `calculateAltitudeAdjustment` or `getProcessingTime` to ensure pathogen destruction at your kitchen's elevation.

## Example Recipes

### Strawberry Jam Syrup 🍓

```typescript
// REMOVED external import: import { calculateSyrupRatio, SyrupStrength, convertVolume } from '@adametherzlab/preserve-calc';

// 2 pounds of fresh strawberries ≈ 6 cups sliced
const syrup = calculateSyrupRatio({
  strength: SyrupStrength.Medium, // 1 part sugar : 2 parts water
  fruitVolumeCups: 6
});

// Convert water to metric for precision scales
const waterMl = convertVolume(syrup.waterCups, "cups", "milliliters");

console.log(`Strawberry Jam Base:`);
console.log(`- ${syrup.sugarCups.toFixed(2)} cups granulated sugar`);
console.log(`- ${waterMl.convertedValue.toFixed(0)}ml water`);
console.log(`- Concentration: ${syrup.concentrationPercent}% sugar by volume`);
```

### Dill Pickle Brine 🥒

```typescript
// REMOVED external import: import { calculateBrineRatio, calculateVinegarRatio, SyrupStrength } from '@adametherzlab/preserve-calc';

// Crisp dill pickle brine at 3.5% salinity
const brine = calculateBrineRatio({
  saltPercentage: 3.5,
  waterVolumeCups: 4
});

// Achieve 5% acidity using standard 5% distilled vinegar (no dilution needed here)
const acid = calculateVinegarRatio({
  targetAcidityPercent: 5,
  availableAcidityPercent: 5,
  totalVolumeCups: 2
});

console.log(`Dill Pickle Brine (4 cups total):`);
console.log(`- ${brine.saltCups.toFixed(3)} cups pickling salt`);
console.log(`- ${acid.vinegarCups.toFixed(1)} cups 5% vinegar`);
console.log(`- ${acid.waterCups.toFixed(1)} cups water`);
```

## Advanced Usage

```typescript
import { 
  calculateBrineRatio, 
  calculateAltitudeAdjustment, 
  convertVolume,
  ProcessingMethod 
} from '@adametherzlab/preserve-calc';

// Prepare 5 gallons of brine for bulk pickling
const baseBrine = calculateBrineRatio({
  saltPercentage: 5,
  waterVolumeCups: 80 // 5 gallons
});

// Adjust for Denver elevation (5,280ft) using water bath method
const altitude = calculateAltitudeAdjustment({
  altitudeFeet: 5280,
  baseTimeMinutes: 15,
  method: ProcessingMethod.WaterBath
});

// Convert salt to tablespoons for kitchen measuring
const saltTbsp = convertVolume(baseBrine.saltCups, "cups", "tablespoons");

console.log(`High-Altitude Pickling Setup:`);
console.log(`- Salt needed: ${saltTbsp.convertedValue.toFixed(1)} tablespoons`);
console.log(`- Processing time: ${altitude.adjustedTimeMinutes} minutes (${altitude.timeAdjustmentMinutes} min altitude adjustment)`);
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT (c) [AdametherzLab](https://github.com/AdametherzLab)
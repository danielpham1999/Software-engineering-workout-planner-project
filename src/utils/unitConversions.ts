export const unitConversions = {
  // Weight conversions
  kgToLbs: (kg: number): number => kg * 2.20462,
  lbsToKg: (lbs: number): number => lbs / 2.20462,

  // Height conversions
  cmToFt: (cm: number): number => cm / 30.48,
  ftToCm: (ft: number): number => ft * 30.48,

  // Format height for display
  formatHeight: (value: number, unit: 'cm' | 'ft'): string => {
    if (unit === 'cm') {
      return `${Math.round(value)} cm`;
    } else {
      const feet = Math.floor(value);
      const inches = Math.round((value - feet) * 12);
      return `${feet}'${inches}"`;
    }
  },

  // Format weight for display
  formatWeight: (value: number, unit: 'kg' | 'lbs'): string => {
    return `${value.toFixed(1)} ${unit}`;
  },

  // Convert weight to a standard unit (kg) for calculations
  normalizeWeight: (value: number, unit: 'kg' | 'lbs'): number => {
    return unit === 'lbs' ? unitConversions.lbsToKg(value) : value;
  },

  // Convert height to a standard unit (cm) for calculations
  normalizeHeight: (value: number, unit: 'cm' | 'ft'): number => {
    return unit === 'ft' ? unitConversions.ftToCm(value) : value;
  },
};

// BMI Calculator (uses normalized values in kg and cm)
export function calculateBMI(
  weight: number,
  weightUnit: 'kg' | 'lbs',
  height: number,
  heightUnit: 'cm' | 'ft'
): number {
  const weightKg = unitConversions.normalizeWeight(weight, weightUnit);
  const heightCm = unitConversions.normalizeHeight(height, heightUnit);
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

// Get BMI category
export function getBMICategory(bmi: number): {
  category: string;
  color: string;
} {
  if (bmi < 18.5) {
    return { category: 'Underweight', color: 'text-blue-400' };
  } else if (bmi < 25) {
    return { category: 'Normal', color: 'text-green-400' };
  } else if (bmi < 30) {
    return { category: 'Overweight', color: 'text-yellow-400' };
  } else {
    return { category: 'Obese', color: 'text-red-400' };
  }
}
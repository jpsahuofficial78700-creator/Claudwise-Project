export const CONFIG = { TARGET_PCT: 70, MIN_INSTANCES: 1, SCALE_UP_DELAY: 1, DAYS: 30, HOURS: 720 };
export const RATES = {
  vm: [{ name: "Small", price: 4, cap: 100 }, { name: "Medium", price: 8, cap: 200 }, { name: "Large", price: 16, cap: 400 }],
  reservedDiscount: 0.4, paas: { price: 6, cap: 150 }, saasPerUser: 150,
  onPrem: { capex: 240000, months: 36, upkeep: 3000, cap: 400 }, storageGb: 2, transferGb: 5,
};

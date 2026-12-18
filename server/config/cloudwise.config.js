module.exports = {
  rollNo: "2500320101172",
  problemId: 2,
  targetUtilization: 0.70,
  minInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerMonth: 720,
  rates: {
    storagePerGbMonth: 2,
    transferOutPerGb: 5,
    saasPerUserMonth: 150,
    reservedDiscount: 0.40,
    paas: { pricePerHour: 6, capacityRps: 150 },
    onPrem: {
      capex: 240000,
      amortizeMonths: 36,
      monthlyUpkeep: 3000,
      capacityRps: 400
    },
    iaas: {
      small: { pricePerHour: 4, capacityRps: 100 },
      medium: { pricePerHour: 8, capacityRps: 200 },
      large: { pricePerHour: 16, capacityRps: 400 }
    }
  }
};
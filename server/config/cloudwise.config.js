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
  },
  presets: {
    collegeErp: [
      10, 8, 6, 5, 8, 25, 60, 120, 220, 300, 280, 240,
      210, 230, 250, 220, 180, 140, 110, 80, 55, 35, 22, 14
    ],
    foodDelivery: [
      40, 25, 15, 10, 10, 15, 30, 55, 80, 100, 120, 180,
      320, 280, 160, 110, 140, 220, 340, 400, 360, 240, 130, 75
    ]
  }
};
const config = require("../config/cloudwise.config");

function round2(value) {
  return Math.round(value * 100) / 100;
}

function calculateCosts(input = {}) {
  const {
    peakRps = 200,
    avgRps = 100,
    storageGb = 500,
    transferOutGb = 200,
    users = 50,
    reservedRatio = 0.3
  } = input;

  const { hoursPerMonth, targetUtilization, minInstances, rates } = config;
  const effectiveCapFactor = targetUtilization;

  const tiers = [
    { name: "small", ...rates.iaas.small },
    { name: "medium", ...rates.iaas.medium },
    { name: "large", ...rates.iaas.large }
  ];
  const chosenTier =
    tiers.find((t) => t.capacityRps * effectiveCapFactor >= peakRps) || tiers[tiers.length - 1];

  const instances = Math.max(
    minInstances,
    Math.ceil(avgRps / (chosenTier.capacityRps * effectiveCapFactor))
  );
  const reservedInstances = Math.floor(instances * Math.max(0, Math.min(1, reservedRatio)));
  const onDemandInstances = instances - reservedInstances;

  const iaasComputeMonthly =
    onDemandInstances * chosenTier.pricePerHour * hoursPerMonth +
    reservedInstances * chosenTier.pricePerHour * hoursPerMonth * (1 - rates.reservedDiscount);

  const paasInstances = Math.max(
    minInstances,
    Math.ceil(avgRps / (rates.paas.capacityRps * effectiveCapFactor))
  );
  const paasComputeMonthly = paasInstances * rates.paas.pricePerHour * hoursPerMonth;

  const onPremAmortizedMonthly = rates.onPrem.capex / rates.onPrem.amortizeMonths;
  const onPremNodes = Math.max(
    minInstances,
    Math.ceil(peakRps / (rates.onPrem.capacityRps * effectiveCapFactor))
  );
  const onPremMonthly = onPremNodes * (onPremAmortizedMonthly + rates.onPrem.monthlyUpkeep);

  const storageMonthly = storageGb * rates.storagePerGbMonth;
  const transferMonthly = transferOutGb * rates.transferOutPerGb;
  const saasMonthly = users * rates.saasPerUserMonth;

  const breakdown = {
    iaas: {
      tier: chosenTier.name,
      instances,
      reservedInstances,
      onDemandInstances,
      monthlyTotal: round2(iaasComputeMonthly + storageMonthly + transferMonthly)
    },
    paas: {
      instances: paasInstances,
      monthlyTotal: round2(paasComputeMonthly + storageMonthly + transferMonthly)
    },
    onPrem: {
      nodes: onPremNodes,
      monthlyTotal: round2(onPremMonthly + transferMonthly)
    },
    saas: {
      users,
      monthlyTotal: round2(saasMonthly)
    }
  };

  const options = [
    { model: "iaas", monthlyTotal: breakdown.iaas.monthlyTotal },
    { model: "paas", monthlyTotal: breakdown.paas.monthlyTotal },
    { model: "onPrem", monthlyTotal: breakdown.onPrem.monthlyTotal },
    { model: "saas", monthlyTotal: breakdown.saas.monthlyTotal }
  ].sort((a, b) => a.monthlyTotal - b.monthlyTotal);

  return {
    roll_no: config.rollNo,
    problem: config.problemId,
    recommended: options[0].model,
    savingsVsMostExpensive: round2(options[options.length - 1].monthlyTotal - options[0].monthlyTotal),
    breakdown
  };
}

module.exports = { calculateCosts };
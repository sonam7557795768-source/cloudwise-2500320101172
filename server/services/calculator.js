const config = require("../config/cloudwise.config");

function round2(value) {
  return Math.round(value * 100) / 100;
}

function resolveCurve(input = {}) {
  const presets = config.presets || {};
  if (Array.isArray(input.trafficCurve) && input.trafficCurve.length === 24) {
    return input.trafficCurve.map((v) => Math.max(0, Number(v) || 0));
  }
  if (input.preset && presets[input.preset]) {
    return presets[input.preset];
  }
  const peak = Number(input.peakRps) || 200;
  const avg = Number(input.avgRps) || 100;
  return Array.from({ length: 24 }, (_, h) => {
    const wave = 0.5 + 0.5 * Math.sin(((h - 6) / 24) * Math.PI * 2);
    return Math.round(Math.max(5, avg * 0.4 + (peak - avg * 0.4) * Math.pow(wave, 1.5)));
  });
}

function buildRecommendation({ needsOsControl, dataOnCampus, costs }) {
  const cheapest = Object.entries(costs)
    .map(([key, val]) => ({ key, total: val.monthlyTotal }))
    .sort((a, b) => a.total - b.total)[0];

  let serviceModel = "PaaS";
  let serviceReason = "Balances low operational overhead with elastic scaling.";

  if (needsOsControl) {
    serviceModel = "IaaS";
    serviceReason = "OS-level control was requested, so VM management is required.";
  } else if (cheapest.key === "saas") {
    serviceModel = "SaaS";
    serviceReason = "User-based subscription is the lowest monthly option for this team size.";
  } else if (cheapest.key === "onPrem") {
    serviceModel = "On-Premise";
    serviceReason = "Amortized hardware and upkeep beat cloud pricing for steady load.";
  }

  let deploymentModel = "Public Cloud";
  let deploymentReason = "No campus residency constraint; public cloud maximizes elasticity.";

  if (dataOnCampus && needsOsControl) {
    deploymentModel = "Private / On-Premise";
    deploymentReason = "Data must stay on campus and OS-level control is required.";
  } else if (dataOnCampus) {
    deploymentModel = "Hybrid Cloud";
    deploymentReason = "Data stays on campus while bursty workloads can leverage cloud elasticity.";
  }

  return {
    serviceModel,
    deploymentModel,
    cheapestOption: cheapest.key,
    reasons: [serviceReason, deploymentReason]
  };
}

function simulateElasticity(curve, capacityPerInstance, configObj) {
  const { targetUtilization, minInstances, scaleUpDelayHours, hoursPerMonth } = configObj;
  const effCap = capacityPerInstance * targetUtilization;

  const neededPerHour = curve.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / effCap))
  );
  const peakInstances = Math.max(...neededPerHour);

  const activeInstances = [];
  const slaBreachHours = [];

  for (let h = 0; h < 24; h++) {
    const prevActive = h === 0 ? minInstances : activeInstances[h - 1];
    const target = neededPerHour[h];
    let nextActive = target;

    if (target > prevActive && scaleUpDelayHours >= 1) {
      nextActive = prevActive;
      slaBreachHours.push({
        hour: h,
        requiredRps: curve[h],
        neededInstances: target,
        activeInstances: nextActive
      });
    }
    activeInstances.push(nextActive);
  }

  const avgDailyActiveExact = activeInstances.reduce((a, b) => a + b, 0) / 24;
  const totalElasticHoursMonth = avgDailyActiveExact * hoursPerMonth;
  const totalFixedHoursMonth = peakInstances * hoursPerMonth;
  const overProvisionWastePct =
    totalFixedHoursMonth > 0
      ? round2(((totalFixedHoursMonth - totalElasticHoursMonth) / totalFixedHoursMonth) * 100)
      : 0;

  const hourly = curve.map((rps, hour) => ({
    hour,
    rps,
    neededInstances: neededPerHour[hour],
    activeInstances: activeInstances[hour],
    fixedPeakInstances: peakInstances,
    slaBreach: activeInstances[hour] < neededPerHour[hour]
  }));

  return {
    peakInstances,
    avgDailyActiveInstances: round2(avgDailyActiveExact),
    totalElasticHoursMonth: round2(totalElasticHoursMonth),
    totalFixedHoursMonth: round2(totalFixedHoursMonth),
    overProvisionWastePct,
    slaBreachCount: slaBreachHours.length,
    slaBreachHours,
    hourly
  };
}

function calculateCosts(input = {}) {
  const {
    storageGb = 500,
    transferOutGb = 200,
    users = 50,
    needsOsControl = false,
    dataOnCampus = false
  } = input;

  const { hoursPerMonth, targetUtilization, minInstances, rates } = config;
  const curve = resolveCurve(input);
  const peakRps = Math.max(...curve);

  const tiers = [
    { name: "small", ...rates.iaas.small },
    { name: "medium", ...rates.iaas.medium },
    { name: "large", ...rates.iaas.large }
  ];
  const chosenTier =
    tiers.find((t) => t.capacityRps * targetUtilization >= peakRps) || tiers[tiers.length - 1];

  const storageMonthly = round2(storageGb * rates.storagePerGbMonth);
  const transferMonthly = round2(transferOutGb * rates.transferOutPerGb);

  const elasticity = simulateElasticity(curve, chosenTier.capacityRps, config);

  const onDemandCompute = round2(elasticity.totalElasticHoursMonth * chosenTier.pricePerHour);

  // Reserved baseline (minInstances for 720h at 40% discount) + remaining elastic burst hours at on-demand
  const reservedBaselineHours = minInstances * hoursPerMonth;
  const burstHours = Math.max(0, elasticity.totalElasticHoursMonth - reservedBaselineHours);
  const reservedCompute = round2(
    reservedBaselineHours * chosenTier.pricePerHour * (1 - rates.reservedDiscount) +
      burstHours * chosenTier.pricePerHour
  );

  const fixedPeakCompute = round2(elasticity.totalFixedHoursMonth * chosenTier.pricePerHour);
  const moneySavedByScaling = round2(Math.max(0, fixedPeakCompute - onDemandCompute));

  const paasInstances = Math.max(
    minInstances,
    Math.ceil(peakRps / (rates.paas.capacityRps * targetUtilization))
  );
  const paasCompute = round2(paasInstances * rates.paas.pricePerHour * hoursPerMonth);

  const onPremAmortized = rates.onPrem.capex / rates.onPrem.amortizeMonths;
  const onPremNodes = Math.max(
    minInstances,
    Math.ceil(peakRps / (rates.onPrem.capacityRps * targetUtilization))
  );
  const onPremCompute = round2(onPremNodes * (onPremAmortized + rates.onPrem.monthlyUpkeep));

  const saasTotal = round2(users * rates.saasPerUserMonth);

  const breakdown = {
    onDemandIaas: {
      tier: chosenTier.name,
      compute: onDemandCompute,
      storage: storageMonthly,
      transfer: transferMonthly,
      monthlyTotal: round2(onDemandCompute + storageMonthly + transferMonthly)
    },
    reservedIaas: {
      tier: chosenTier.name,
      baselineInstances: minInstances,
      peakInstances: elasticity.peakInstances,
      discount: rates.reservedDiscount,
      compute: reservedCompute,
      storage: storageMonthly,
      transfer: transferMonthly,
      monthlyTotal: round2(reservedCompute + storageMonthly + transferMonthly)
    },
    paas: {
      instances: paasInstances,
      compute: paasCompute,
      storage: storageMonthly,
      transfer: transferMonthly,
      monthlyTotal: round2(paasCompute + storageMonthly + transferMonthly)
    },
    onPrem: {
      nodes: onPremNodes,
      compute: onPremCompute,
      storage: 0,
      transfer: transferMonthly,
      monthlyTotal: round2(onPremCompute + transferMonthly)
    },
    saas: {
      users,
      compute: saasTotal,
      storage: 0,
      transfer: 0,
      monthlyTotal: saasTotal
    }
  };

  const recommendation = buildRecommendation({
    needsOsControl: Boolean(needsOsControl),
    dataOnCampus: Boolean(dataOnCampus),
    costs: breakdown
  });

  const sorted = Object.entries(breakdown)
    .map(([model, v]) => ({ model, monthlyTotal: v.monthlyTotal }))
    .sort((a, b) => a.monthlyTotal - b.monthlyTotal);

  return {
    roll_no: config.rollNo,
    problem: config.problemId,
    recommended: recommendation.cheapestOption,
    recommendation,
    savingsVsMostExpensive: round2(sorted[sorted.length - 1].monthlyTotal - sorted[0].monthlyTotal),
    elasticity: {
      ...elasticity,
      moneySavedByScaling
    },
    breakdown
  };
}

module.exports = { calculateCosts };

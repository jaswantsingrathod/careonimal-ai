const calculateRiskScore = ({
  symptoms,
  durationDays,
  age,
  vaccinated
}) => {
  let score = 0;

  if (symptoms.includes("vomiting")) score += 2;
  if (symptoms.includes("diarrhea")) score += 2;
  if (symptoms.includes("fever")) score += 3;
  if (symptoms.includes("critical_condition")) score += 5;

  if (durationDays >= 2) score += 2;

  if (age !== null && (age < 1 || age > 8)) score += 2;

  if (vaccinated === false) score += 2;

  return Math.min(score, 10);
};

const getActionPlan = (score) => {
  if (score <= 3)
    return "Monitor at home and ensure hydration.";
  if (score <= 6)
    return "Visit a veterinarian within 24–48 hours.";
  if (score <= 8)
    return "Urgent vet visit recommended within 24 hours.";
  return "Seek emergency veterinary care immediately.";
};

export { calculateRiskScore, getActionPlan };

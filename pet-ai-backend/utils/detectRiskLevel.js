const detectRiskLevel = (symptoms) => {
    if (symptoms.includes("critical_condition")) return "emergency";

    if (
        symptoms.includes("vomiting") ||
        symptoms.includes("diarrhea") ||
        symptoms.includes("fever")
    ) {
        return "medium";
    }

    if (symptoms.length > 0) return "low";

    return "unknown";
};

export default detectRiskLevel;

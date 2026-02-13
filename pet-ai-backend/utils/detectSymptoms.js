const detectSymptoms = (message) => {
    const text = message.toLowerCase();

    const symptoms = [];

    if (text.includes("vomit")) symptoms.push("vomiting");
    if (text.includes("diarrhea")) symptoms.push("diarrhea");
    if (text.includes("not eating")) symptoms.push("loss_of_appetite");
    if (text.includes("fever")) symptoms.push("fever");
    if (text.includes("cough")) symptoms.push("coughing");
    if (text.includes("lethargic")) symptoms.push("lethargy");
    if (text.includes("not breathing") || text.includes("unconscious"))
        symptoms.push("critical_condition");

    return symptoms;
};

export default detectSymptoms;

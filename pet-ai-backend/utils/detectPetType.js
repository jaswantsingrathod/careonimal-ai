const detectPetType = (message) => {
    const text = message.toLowerCase();

    if (text.includes("dog") || text.includes("puppy")) return "dog";
    if (text.includes("cat") || text.includes("kitten")) return "cat";
    if (text.includes("bird") || text.includes("parrot")) return "bird";
    if (text.includes("rabbit")) return "rabbit";

    return null;
};

export default detectPetType;

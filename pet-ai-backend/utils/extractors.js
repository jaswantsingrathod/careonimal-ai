const extractAge = (message) => {
  const match = message.match(/(\d+)\s*(year|yr)/i);
  return match ? parseInt(match[1]) : null;
};

const extractDuration = (message) => {
  const match = message.match(/(\d+)\s*(day|days)/i);
  return match ? parseInt(match[1]) : null;
};

const extractVaccination = (message) => {
  if (message.toLowerCase().includes("not vaccinated")) return false;
  if (message.toLowerCase().includes("vaccinated")) return true;
  return null;
};

export { extractAge, extractDuration, extractVaccination };

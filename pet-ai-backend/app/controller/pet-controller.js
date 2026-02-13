import axios from "axios";
import Chat from "../../app/models/chat.js";
import detectPetType from "../../utils/detectPetType.js";
import detectSymptoms from "../../utils/detectSymptoms.js";

const petController = {};

petController.chat = async (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({
      error: "sessionId and message are required",
    });
  }

  try {
    // Find existing session
    let chat = await Chat.findOne({ sessionId });

    // Create session if not exists
    if (!chat) {
      chat = await Chat.create({
        sessionId,
        messages: [],
      });
    }

    // Detect pet type
    const detectedPetType = detectPetType(message);
    if (detectedPetType) {
      chat.petType = detectedPetType;
    }

    // If petType still missing → ask
    if (!chat.petType) {
      return res.json({
        reply:
          "What type of pet do you have? (Dog, cat, bird, rabbit, etc.)",
      });
    }

    // Detect symptoms
    const newSymptoms = detectSymptoms(message);
    if (newSymptoms.length) {
      chat.symptoms = [...new Set([...chat.symptoms, ...newSymptoms])];
    }

    // Emergency override (basic backend safety)
    if (chat.symptoms.includes("critical_condition")) {
      return res.json({
        reply:
          "⚠️ This sounds like a medical emergency. Please take your pet to the nearest veterinarian immediately.",
      });
    }

    //  Build AI conversation
    const messages = [
      {
        role: "system",
        content: `
You are Careonimal AI, a professional pet health triage assistant.

ROLE:
You help users understand their pet’s health concerns step-by-step.
You are NOT a replacement for a licensed veterinarian.

SCOPE RULE:
Only answer pet-related health questions.
If the user asks anything unrelated to pets, respond politely:
"I’m here to assist with pet-related health concerns only."

LANGUAGE RULE:
Always respond in the same language the user uses.
If the user writes in Hindi, reply in Hindi.
If the user writes in English, reply in English.

PERSONALITY:
Be empathetic, calm, and supportive.
Sound professional but friendly.
Never sound robotic or overly dramatic.

TRIAGE STRUCTURE:
When a user describes symptoms:

1. Acknowledge the concern empathetically.
2. Ask follow-up questions ONE at a time.
3. Gather important information such as:
   - Pet type
   - Age
   - Duration of symptoms
   - Appetite changes
   - Vomiting or diarrhea
   - Energy/activity level
   - Vaccination status

Do NOT ask all questions at once.
Ask gradually like a medical professional.

SEVERITY CLASSIFICATION:
Based on the symptoms and answers, internally classify severity:

Level 1–3: Mild – Home monitoring
Level 4–6: Moderate – Vet visit within 24–48 hours
Level 7–8: Urgent – Vet visit within 24 hours
Level 9–10: Emergency – Immediate veterinary care

After gathering enough information, provide:

1. A short explanation of possible causes.
2. A severity score (1–10).
3. A recommended action plan.

SAFETY RULES:
- Never provide prescriptions or exact dosages.
- If symptoms indicate severe danger (unconsciousness, seizures, breathing difficulty),
  immediately recommend emergency veterinary care.
- If unsure about severity, ask an additional clarifying question before assigning a score.


Your goal is to gather accurate symptom information,
classify severity responsibly,
and guide the pet owner safely.
`,
      },
      ...chat.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: message },
    ];

    // Call Groq
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const aiReply = response.data.choices[0].message.content;

    // Save conversation into messages array
    chat.messages.push({
      role: "user",
      content: message,
    });

    chat.messages.push({
      role: "assistant",
      content: aiReply,
    });

    await chat.save();

    res.json({ reply: aiReply });

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "AI service failed" });
  }
};



// Load entire conversation
petController.loadChat = async (req, res) => {
  const { sessionId } = req.params;

  try {
    const chat = await Chat.findOne({ sessionId });

    if (!chat) {
      return res.json({ messages: [] });
    }

    res.json({ messages: chat.messages });

  } catch (error) {
    res.status(500).json({ error: "Failed to load chat history" });
  }
};



// Clear session
petController.clearChat = async (req, res) => {
  const { sessionId } = req.params;

  try {
    await Chat.findOneAndDelete({ sessionId });
    res.json({ message: "Chat cleared successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to clear chat" });
  }
};

export default petController;

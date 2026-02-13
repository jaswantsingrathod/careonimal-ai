import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const chatSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true, // one session = one document
    },

    petType: {
      type: String,
      default: null,
    },

    messages: [messageSchema], //  conversation array

    symptoms: {
      type: [String],
      default: [],
    },

    riskScore: {
      type: Number,
      default: 0,
    },

    actionPlan: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;

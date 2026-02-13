import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import petController from "./app/controller/pet-controller.js";
import ConfigureDB from "./config/db.js";

dotenv.config();
ConfigureDB();

const app = express();
app.use(express.json());
app.use(cors());

const port = process.env.PORT;

app.post("/chat/api", petController.chat);
app.get("/chat/api/:sessionId", petController.loadChat);
app.delete("/chat/api/:sessionId", petController.clearChat);

app.listen(port, () => {
    console.log(`server is running on port ${port}`)
})
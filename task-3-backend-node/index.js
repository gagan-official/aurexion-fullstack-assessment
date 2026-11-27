import express from "express";
import { router as tasksRouter } from "./routes/tasks.js";
const PORT = 8000;

const app = express();

app.use(express.json());
app.use("/tasks", tasksRouter);

app.listen(PORT, () => console.log("Server is up on port", PORT));

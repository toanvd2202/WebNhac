import express from "express";
import cors from "cors";
import songRoutes from "./routes/song.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/songs", songRoutes);

export default app;
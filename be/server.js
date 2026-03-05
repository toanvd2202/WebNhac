import dotenv from "dotenv";
dotenv.config();

import aiRoutes from "./src/routes/aiRoutes.js";

console.log("MONGO_URI=", process.env.MONGO_URI);

import connectDB from "./src/config/db.js";
import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

connectDB();

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

app.get("/", (req, res) => {
    res.send("WebNhac Backend is running");
});

app.use("/api/ai", aiRoutes);
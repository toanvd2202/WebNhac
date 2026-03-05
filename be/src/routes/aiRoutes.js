import express from "express";
import { recommendSongs } from "../services/aiService.js";

const router = express.Router();

router.post("/recommend", async (req, res) => {
    // try {
    //     const recommendations = await recommendSongs(req.body);
    //     res.json(recommendations);
    // } catch (err) {
    //     console.error(err);
    //     res.status(500).json({ message: "AI recommend failed" });
    // }
    try {
        const { title, artist, genre } = req.body;

        if (!title || artist ) {
            return res.status(400).json({ message: "Missing song info" });
        }

        const suggestions = await recommendSongs({ title, artist, genre });
        res.json(suggestions);
    } catch (err) {
        console.error("AI recommend error", err);
        res.status(500).json({ message: "AI recommendation failed" });
    }
});

export default router;
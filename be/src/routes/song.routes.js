import express from "express";
import { getSongs, createSong, updateSong, deleteSong } from "../controllers/song.controller.js";
import Song from "../models/Song.js";

const router = express.Router();


router.post("/", createSong);
router.get("/", getSongs);
router.put("/:id", updateSong);
router.delete("/:id", deleteSong);

// router.get("/", async (req, res) => {
//     try {
//         const songs = await Song.find();
//         res.json(songs);
//     } catch (err) {
//         res.status(500).json({ message: err.message });
//     }
// });

// router.post("/", async (req, res) => {
//     try {
//         const song = await Song.create(req.body);
//         res.status(201).json(song);
//     } catch (err) {
//         res.status(400).json({ message: err.message });
//     }
// });

export default router;
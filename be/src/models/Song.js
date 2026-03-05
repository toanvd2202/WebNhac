import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
    {
        title: { type: String, required: true},
        artist: { type: String, required: true},
        album: String,
        genre: String,
        audioUrl: { type: String, required: true},
        coverUrl: { type: String},
        imageUrl: String,
        duration: { type: Number}
    },
    { timestamps: true}
);

export default mongoose.model("Song", songSchema);
import axios from "axios";

export const recommendSongs = (song) => {
    return axios.post("http://localhost:5000/api/ai/recommend", song);
};
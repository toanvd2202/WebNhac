import axios from "axios";

const API_URL = "http://localhost:5000/api/songs";

export const getSongs = async () => {
    const res = await axios.get(API_URL);
    return res.data;
};
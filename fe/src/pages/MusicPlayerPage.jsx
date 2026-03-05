import { useRef, useState, useEffect } from "react";
import { getSongs } from "../services/songService";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import SongInfo from "../components/SongInfo";
import AudioControls from "../components/AudioControls";
import AlbumArt from "..//components/AlbumArt";
import "../styles/musicPlayer.css";
import { FaTimes, FaMusic, FaPlus, FaRandom, FaStepBackward, FaPause, FaPlay, FaStepForward, FaRedoAlt, FaRedo, FaVolumeUp, FaEdit } from "react-icons/fa";
import axios from "axios";

const API_URL = "http://localhost:5000/api/songs";

function MusicPlayerPage() {
    const audioRef = useRef(null);
    const [songs, setSongs] = useState([]);
    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loading, setLoading] = useState(true);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.7);

    const [isShuffle, setIsShuffle] = useState(false);
    const [repeatMode, setRepeatMode] = useState("off");

    const [aiSuggestions, setAiSuggestions] = useState([]);

    const [showPlaylist, setShowPlaylist] = useState(true);
    const [showForm, setShowForm] = useState(true);

    const [formData, setFormData] = useState({
        title: "",
        artist: "",
        genre: "",
        audioUrl: "",
        imageUrl: ""
    });

    const [editingId, setEditingId] = useState(null);

    const fetchSongs = async () => {
        try {
            const res = await axios.get(API_URL);
            setSongs(res.data);
        } catch (err) {
            console.error("Load songs failed", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAISuggestions = async (song) => {
        try {
            const res = await axios.post("http://localhost:5000/api/ai/recommend", {
                title: song.title,
                artist: song.artist,
                genre: song.genre,
            });
            setAiSuggestions(res.data);
        } catch (err) {
            console.error("AI Error", err);
            setAiSuggestions([]);
        }
    };

    useEffect(() => {
        if (currentSong) {
            fetchAISuggestions(currentSong);
        }
    }, [currentSong]);

    useEffect(() => {
        if (songs.length > 0 && !currentSong) {
            setCurrentSong(songs[0]);
        }
    }, [songs]);

    useEffect(() => {
        fetchSongs();
    }, []);

    const handleSelectSong = (song) => {
        const index = songs.findIndex(s => s._id === song._id);

        setCurrentSong(song);
        setCurrentIndex(index);
        setIsPlaying(false);

        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.load();
        }

        fetchAISuggestions(song);
    };

    const getRelatedSongs = () => {
        if (!currentSong) return [];

        return songs.filter(song =>
            song._id !== currentSong._id &&
            (
                song.genre === currentSong.genre ||
                song.artist === currentSong.artist
            )
        ).slice(0, 5);
    };

    const toggleShuffle = () => {
        setIsShuffle(!isShuffle);
    };

    const toggleRepeat = () => {
        setRepeatMode(prev => {
            if (prev === "off") return "one";
            if (prev === "one") return "all";
            return "off";
        });
    };

    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const playNext = () => {
        if (songs.length === 0) return;

        if (repeatMode === "one") {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
            return;
        }

        let nextIndex;

        if (isShuffle) {
            do {
                nextIndex = Math.floor(Math.random() * songs.length);
            } while (nextIndex === currentIndex && songs.length > 1);
        } else {
            nextIndex = currentIndex + 1;
        }

        if (nextIndex >= songs.length) {
            if (repeatMode === "all") {
                nextIndex = 0;
            } else {
                setIsPlaying(false);
                return;
            }
        }

        setCurrentIndex(nextIndex);
        setCurrentSong(songs[nextIndex]);
        setIsPlaying(false);
    };

    const playPrev = () => {
        if (songs.length === 0) return;

        let prevIndex;

        if (isShuffle) {
            prevIndex = Math.floor(Math.random() * songs.length);
        } else {
            prevIndex = currentIndex === 0 ? songs.length -1 : currentIndex - 1;
        }

        setCurrentIndex(prevIndex);
        setCurrentSong(songs[prevIndex]);
        setIsPlaying(false);
    };

    const handleTimeUpdate = () => {
        setCurrentTime(audioRef.current.currentTime);
        setDuration(audioRef.current.duration || 0);
    };

    const handleSeek = (e) => {
        const time = Number(e.target.value);
        audioRef.current.currentTime = time;
        setCurrentTime(time);
    };

    const handleVolumeChange = (e) => {
        const vol = Number(e.target.value);
        setVolume(vol);
        audioRef.current.volume = vol;
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setFormData({
            title: "",
            artist: "",
            genre: "",
            audioUrl: "",
            imageUrl: ""
        });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, formData);
            } else {
                await axios.post(API_URL, formData);
            }

            resetForm();
            fetchSongs();
        } catch (err) {
            console.error("Save song failed", err);
        }
    };

    const handleEdit = (song) => {
        setEditingId(song._id);
        setFormData({
            title: song.title,
            artist: song.artist,
            genre: song.genre,
            audioUrl: song.audioUrl,
            imageUrl: song.imageUrl
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this song?")) return;

        try {
            await axios.delete(`${API_URL}/${id}`);
            fetchSongs();
            if (currentSong?._id === id) {
                setCurrentSong(null);
            }
        } catch (err) {
            console.error("Delete failed", err);
        }
    };

    const formatTime = (time) => {
        if (!time) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60).toString().padStart(2, "0");
        return `${minutes}:${seconds}`;
    };

    if (loading) {
        return <div style={{ padding: 20 }}>Loading...</div>
    }

    return (
        <div className="music-page">
            <Header/>
            
            <div className="music-layout">
                <aside className={`sidebar ${!showPlaylist ? "collapsed" : ""}`}>
                    <div className="sidebar-header">
                        {showPlaylist && <h3>Playlist</h3>}

                        <button
                            className="toggle-btn"
                            onClick={() => setShowPlaylist(!showPlaylist)}
                            title={showPlaylist ? "Đóng playlist" : "Mở playlist"}
                        >
                            {showPlaylist ? <FaTimes/> : <FaMusic/>}
                        </button>
                    </div>

                    <div className="sidebar-content">
                        {songs.map(song => (
                            <div
                                key={song._id}
                                className={`sidebar-song ${currentSong?._id === song._id ? "active" : ""}`}
                                onClick={() => handleSelectSong(song)}
                            >
                                {song.title}
                            </div>
                        ))}
                    </div>
                </aside>


                <main className="player-main">
                    {!showForm && (
                        <button className="floating-btn right" onClick={() => setShowForm(true)}><FaPlus/> Quản lý bài hát</button>
                    )}

                    {currentSong && (
                        <>
                            <div className="song-display">
                                <img src={currentSong.imageUrl || "/img/default.jpg"}
                                        alt={currentSong.title}
                                        className={`album-image ${isPlaying ? "spinning" : ""}`}/>
                                <div className="song-meta">
                                    <h2>{currentSong.title}</h2>
                                    <p>{currentSong.artist}</p>
                                    <span>{currentSong.genre}</span>
                                </div>
                            </div>
                            <div className="player-controls">
                                <button className={isShuffle ? "active" : ""} onClick={toggleShuffle} title="Shuffle"><FaRandom/></button>

                                <button onClick={playPrev}><FaStepBackward/></button>

                                <button className="play-btn" onClick={togglePlay}>{isPlaying ? <FaPause/> : <FaPlay/>}</button>

                                <button onClick={playNext}><FaStepForward/></button>

                                <button className={repeatMode !== "off" ? "active" : ""} onClick={toggleRepeat} title={`Repeat: ${repeatMode}`}>{repeatMode === "one" ? <FaRedoAlt/> : <FaRedo/>}</button>
                            </div>

                            <div className="progress-bar">
                                <span>{formatTime(currentTime)}</span>
                                <input type="range" min="0" max={duration} value={currentTime} onChange={handleSeek}/>
                                <span>{formatTime(duration)}</span>
                            </div>

                            <div className="volumn-control">
                                <FaVolumeUp/>
                                <input type="range" min="0" max="1" step="0.01" value={volume} onChange={handleVolumeChange}/>
                            </div>
                        </>
                    )}
                </main>

                {showForm && (
                    <aside className="right-panel">
                        <div className="right-header">
                            <h3>{editingId ? "Sửa bài hát" : "Thêm bài hát"}</h3>
                            <button className="toggle-btn" onClick={() => setShowForm(false)}><FaTimes/></button>
                        </div>

                        <form onSubmit={handleSubmit} className="song-form">
                            <input name="title" placeholder="Tên bài hát" value={formData.title} onChange={handleChange} />
                            <input name="artist" placeholder="Ca sĩ" value={formData.artist} onChange={handleChange} />
                            <input name="genre" placeholder="Thể loại" value={formData.genre} onChange={handleChange} />
                            <input name="audioUrl" placeholder="/music/xxx.mp3" value={formData.audioUrl} onChange={handleChange} />
                            <input name="imageUrl" placeholder="Cover URL" value={formData.imageUrl} onChange={handleChange} />

                            <button type="submit">
                                {editingId ? "Cập nhật" : "Thêm mới"}
                            </button>

                            {editingId && (
                                <button type="button" className="cancel-btn" onClick={resetForm}>Hủy</button>
                            )}
                        </form>

                        <div className="song-manage">
                            {songs.map(song => (
                                <div key={song._id} className="manage-item">
                                    <span>{song.title}</span>
                                    <div>
                                        <button onClick={() => handleEdit(song)}><FaEdit color="#ffffff"/></button>
                                        <button onClick={() => handleDelete(song._id)}><FaTimes color="#ffffff"/></button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="ai-recommend">
                            <h3>Gợi ý cho bạn</h3>
                            <ul>
                                {(
                                    aiSuggestions.length > 0
                                        ? aiSuggestions
                                        : getRelatedSongs()
                                ).length === 0 && (
                                    <li>Không có gợi ý</li>
                                )}

                                {(aiSuggestions.length > 0
                                    ? aiSuggestions
                                    : getRelatedSongs()
                                ).map((song, index) => (
                                    <li key={index} onClick={() => handleSelectSong(song)} style={{ cursor: "pointer" }}>
                                        <strong>{song.title}</strong> -{song.artist}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                )}
            </div>

            {currentSong && (
                <audio ref={audioRef} src={currentSong.audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={playNext}/>
            )}
        </div>
    );
}

export default MusicPlayerPage;
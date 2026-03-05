import { useEffect, useState } from "react";

function AudioControls({audioRef, isPlaying, setIsPlaying}) {
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState("00:00");
    const [duration, setDuration] = useState("--:--");

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.onloadedmetadata = () => {
            setDuration(formatTime(audio.duration));
        };

        audio.ontimeupdate = () => {
            setProgress((audio.currentTime / audio.duration) * 100 || 0);
            setCurrentTime(formatTime(audio.currentTime));
        };
    }, [audioRef]);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (e) => {
        const audio = audioRef.current;
        const time = (e.target.value / 100) * audio.duration;
        audio.currentTime = time;
    };

    return (
        <div className="audio-controls">
            <button onClick={togglePlay} className="play-btn">
                {isPlaying ? "Pause" : "Play"}
            </button>
            <span>{currentTime}</span>
            <input type="range" value={progress} onChange={handleSeek} className="progress-bar"/>
            <span>{duration}</span>
        </div>
    );
}

function formatTime(time) {
    if (!time) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}

export default AudioControls;
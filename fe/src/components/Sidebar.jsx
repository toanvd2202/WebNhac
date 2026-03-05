function Sidebar ({songs, currentSong, onSelectSong}){
    return (
        <div className="sidebar">
            <h4>List Song</h4>

            {songs.map((song) => (
                <div key={song.id} className={`song-item ${song.id === currentSong.id ? "active" : ""}`} onClick={() => onSelectSong(song)}>{song.title}</div>
            ))}
        </div>
    );
}

export default Sidebar;
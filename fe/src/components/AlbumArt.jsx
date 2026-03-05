function AlbumArt({cover}) {
    return (
        <div className="album-art">
            {cover ? <img src={cover} alt="cover"/> : null}
        </div>
    );
}

export default AlbumArt;
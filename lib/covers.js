function getCoverUrl(imageId, size = 'cover_big') {
    if (!imageId) {
        return null;
    }
    return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`;
}

export {getCoverUrl};
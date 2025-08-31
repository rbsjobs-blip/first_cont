// src/utils/constants.js

export const CONFIG = {
    MEMORY_MATCH_AUDIO_DELAY_MS: 300,
    MEMORY_UNFLIP_DELAY_MS: 1200,
    // Image processing config for storage optimization
    MAX_IMAGE_WIDTH: 800,   // Max width for resized images (pixels)
    MAX_IMAGE_HEIGHT: 800,  // Max height for resized images (pixels)
    IMAGE_COMPRESSION_QUALITY: 0.8, // JPEG quality (0.1 to 1.0, 1.0 being highest)
    // File size warning thresholds (original file size, before processing)
    MAX_IMAGE_FILE_SIZE_FOR_WARNING_BYTES: 1.5 * 1024 * 1024, // 1.5 MB original size
    MAX_AUDIO_FILE_SIZE_FOR_WARNING_BYTES: 2 * 1024 * 1024, // 2 MB original size
    LOCAL_STORAGE_APPROX_LIMIT_MB: 5 // Informational for error message
};

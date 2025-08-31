// src/modules/cards/CardValidator.js
import { CONFIG } from '../../utils/constants.js';

/**
 * Validates the main text input for a card.
 * @param {string} word - The word/identifier for the card.
 * @returns {{isValid: boolean, message: string}}
 */
export function validateCardInputs(word) {
    if (!word) {
        return { isValid: false, message: "Word/Identifier is required." };
    }
    return { isValid: true, message: "" };
}

/**
 * Validates a media file (image or audio) based on its size.
 * Returns a warning message if the file is larger than the configured threshold.
 * @param {File} file - The file to validate.
 * @param {'image'|'audio'} fileType - The type of the file.
 * @returns {{message: string, level: 'warning'|null}} - An object with a potential warning message.
 */
export function validateMediaFile(file, fileType) {
    if (!file) {
        return { message: "", level: null };
    }

    const maxSize = fileType === 'image'
        ? CONFIG.MAX_IMAGE_FILE_SIZE_FOR_WARNING_BYTES
        : CONFIG.MAX_AUDIO_FILE_SIZE_FOR_WARNING_BYTES;

    if (file.size > maxSize) {
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        const message = `Warning: ${fileType} file is large (${sizeInMB} MB). Large files consume significant storage and may prevent saving the set.`;
        return { message, level: 'warning' };
    }

    return { message: "", level: null };
}
// src/utils/helpers.js

/**
 * Sanitizes a filename to be used as a card's word/identifier.
 * It removes the extension, replaces underscores/hyphens with spaces,
 * and capitalizes the first letter of each word.
 * @param {string} filename - The original filename.
 * @returns {string} The sanitized string.
 */
export function sanitizeFilenameForWord(filename) {
    let nameWithoutExtension = filename.substring(0, filename.lastIndexOf('.')) || filename;
    // Replace underscores and hyphens with spaces
    let sanitized = nameWithoutExtension.replace(/[_-]/g, ' ');
    // Remove excessive spacing
    sanitized = sanitized.replace(/\s+/g, ' ').trim();
    // Optional: Capitalize first letter of each word (Title Case)
    sanitized = sanitized.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.substring(1)).join(' ');
    return sanitized;
}

/**
 * Creates a debounced function that delays invoking the provided function
 * until after `wait` milliseconds have elapsed since the last time
 * the debounced function was invoked.
 * @param {Function} func The function to debounce.
 * @param {number} wait The number of milliseconds to delay.
 * @returns {Function} Returns the new debounced function.
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
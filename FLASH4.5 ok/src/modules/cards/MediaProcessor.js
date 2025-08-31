// src/modules/cards/MediaProcessor.js

/**
 * Reads a file and returns its content as a Data URL.
 * @param {File} file The file to read.
 * @returns {Promise<string>} A promise that resolves with the data URL.
 */
export function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = (errorEvent) => reject(errorEvent.target.error || new Error("FileReader error"));
        reader.readAsDataURL(file);
    });
}

/**
 * Resizes an image file, maintaining aspect ratio, and returns it as a JPEG Data URL.
 * @param {File} file The image file to resize.
 * @param {number} maxWidth The maximum width of the output image.
 * @param {number} maxHeight The maximum height of the output image.
 * @param {number} [quality=0.8] The quality of the output JPEG image (0.1 to 1.0).
 * @returns {Promise<string>} A promise that resolves with the resized image's data URL.
 */
export async function resizeImage(file, maxWidth, maxHeight, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                // Calculate new dimensions while maintaining aspect ratio
                if (width > height) { // Landscape
                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                } else { // Portrait or Square
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                // Ensure white background for transparent images if saving as JPEG
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, width, height);

                // Export as JPEG with specified quality
                try {
                    const dataUrl = canvas.toDataURL('image/jpeg', quality);
                    resolve(dataUrl);
                } catch (canvasError) {
                    reject(new Error(`Canvas export error: ${canvasError.message}`));
                }
            };
            img.onerror = (imgError) => {
                reject(new Error(`Image loading error: ${imgError.message || 'Could not load image'}`));
            };
            img.src = e.target.result;
        };
        reader.onerror = (readerError) => {
            reject(new Error(`File reading error: ${readerError.target.error || 'Unknown error'}`));
        };
        reader.readAsDataURL(file);
    });
}
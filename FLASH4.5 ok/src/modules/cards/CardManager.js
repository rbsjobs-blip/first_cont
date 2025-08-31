// src/modules/cards/CardManager.js

/**
 * Generates a unique ID string.
 * Combines the current timestamp with a random string.
 * @returns {string} A unique ID.
 */
export function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 15);
}

/**
 * Builds a card data object from provided details.
 * @param {object} details - The raw details for the card.
 * @param {string} details.word - The word/identifier.
 * @param {string|null} details.imageDataUrl - The image data URL.
 * @param {string|null} details.audioDataUrl - The audio data URL.
 * @param {boolean} details.useTTS - Whether to use TTS.
 * @param {object} details.ttsParams - TTS parameters (voiceName, rate, pitch).
 * @param {object|null} [existingCard=null] - The existing card data if we are updating a card.
 * @returns {object} The constructed card data object.
 */
export function buildCardData(details, existingCard = null) {
    const { word, imageDataUrl, audioDataUrl, useTTS, ttsParams } = details;

    // Start with existing data or create a new object with a new ID
    const cardData = existingCard ? { ...existingCard } : { id: generateUniqueId() };

    // Populate common fields
    cardData.word = word;
    cardData.audioType = useTTS ? 'tts' : (audioDataUrl ? 'file' : 'none');
    cardData.ttsText = useTTS ? word : null;
    cardData.ttsParams = useTTS ? { ...ttsParams } : null;

    // Explicitly handle media URLs to allow for clearing them
    if (imageDataUrl !== undefined) {
        cardData.imageDataUrl = imageDataUrl;
    }
    if (audioDataUrl !== undefined) {
        cardData.audioDataUrl = audioDataUrl;
    } else if (!useTTS) {
        // If not using TTS and no audio file is provided, ensure audioDataUrl is null
        cardData.audioDataUrl = null;
    }

    return cardData;
}

/**
 * Adds a new card or updates an existing one in a list of cards.
 * Returns a new array with the updated list.
 * @param {object} cardData - The card data to add or update.
 * @param {Array<object>} currentCards - The current array of cards.
 * @param {string|null} editingCardId - The ID of the card being edited, or null if adding a new card.
 * @returns {Array<object>} A new array containing the updated list of cards.
 */
export function addOrUpdateCardInList(cardData, currentCards, editingCardId) {
    const newCards = [...currentCards]; // Create a shallow copy to avoid direct mutation
    if (editingCardId) {
        const index = newCards.findIndex(card => card.id === editingCardId);
        if (index > -1) {
            newCards[index] = cardData;
        }
    } else {
        newCards.push(cardData);
    }
    return newCards;
}

/**
 * Deletes a card from a list of cards based on its ID.
 * @param {string} cardIdToDelete - The ID of the card to delete.
 * @param {Array<object>} currentCards - The current array of cards.
 * @returns {Array<object>} A new array containing the updated list of cards.
 */
export function deleteCardFromList(cardIdToDelete, currentCards) {
    return currentCards.filter(card => card.id !== cardIdToDelete);
}
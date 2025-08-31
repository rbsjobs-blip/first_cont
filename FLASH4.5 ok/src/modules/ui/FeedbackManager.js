// src/modules/ui/FeedbackManager.js

/**
 * Displays a feedback message to the user in a specified element.
 * @param {HTMLElement} element - The DOM element where the feedback will be displayed.
 * @param {string} message - The message to display.
 * @param {'info'|'success'|'warning'|'error'} [type='info'] - The type of message, for styling.
 */
export function provideFeedback(element, message, type = 'info') {
    if (!element) return;
    element.textContent = message;
    element.className = `feedback-message ${type}`;
    if (!message) {
        element.style.display = 'none';
    } else {
        element.style.display = 'block';
    }
}
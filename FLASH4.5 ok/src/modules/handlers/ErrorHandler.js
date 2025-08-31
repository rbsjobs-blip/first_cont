// src/modules/handlers/ErrorHandler.js
import { provideFeedback } from '../ui/FeedbackManager.js';

/**
 * A centralized class for handling errors throughout the application.
 */
class ErrorHandler {
    /**
     * Handles a generic error. Logs the full error for debugging
     * and shows a user-friendly message.
     * @param {Error} error - The error object caught.
     * @param {string} userMessage - The user-friendly message to display.
     */
    handle(error, userMessage = 'Ocorreu um erro inesperado. Tente novamente.') {
        console.error('[ErrorHandler] Caught an error:', error);
        provideFeedback(userMessage, 'error');
    }

    /**
     * Handles a validation error, typically from user input.
     * Shows a warning message to the user.
     * @param {string} message - The validation message to display.
     */
    handleValidationError(message) {
        // Validation errors are not critical, so we just show a warning.
        provideFeedback(message, 'warning');
    }
}

export const errorHandler = new ErrorHandler();
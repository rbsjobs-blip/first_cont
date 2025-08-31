// js/grammar.js - Logic for the interactive grammar exercises on grammar.html
// Attaches listeners to static HTML and provides feedback.

document.addEventListener('DOMContentLoaded', () => {

    // --- DATA (Source of Truth) ---
    const unscrambleData = [
        { jumbled: "Leo young is picture in the first", correctQuestion: "Is Leo young in the first picture", answerKeywords: ["yes"] },
        { jumbled: "Sofia shy adolescent an as is", correctQuestion: "Is Sofia shy as an adolescent", answerKeywords: ["yes"] },
        { jumbled: "Leo's personality like what is he meets Sofia when", correctQuestion: "What is Leo's personality like when he meets Sofia", answerKeywords: ["friendly"] },
        { jumbled: "Sofia's trait main what is project the during science", correctQuestion: "What is Sofia's main trait during the science project", answerKeywords: ["serious"] },
        { jumbled: "Leo handsome is man a as older when", correctQuestion: "Is Leo handsome when he is an older man", answerKeywords: ["yes"] },
        { jumbled: "talkative Sofia adult an as is", correctQuestion: "Is Sofia talkative as an adult", answerKeywords: ["yes", "talkative"] }, // From vocab page
        { jumbled: "Leo and Sofia happy are end the in story of the", correctQuestion: "Are Leo and Sofia happy in the end of the story", answerKeywords: ["yes"] },
        { jumbled: "dog their cute is", correctQuestion: "Is their dog cute", answerKeywords: ["yes"] },
        { jumbled: "what Sofia like is she helps Leo when study", correctQuestion: "What is Sofia like when she helps Leo study", answerKeywords: ["smart", "kind"] },
        { jumbled: "unfriendly Sofia is argument the after moment for a", correctQuestion: "Is Sofia unfriendly for a moment after the argument", answerKeywords: ["yes"] }
    ];

    const quizData = [
        { question: "Is Leo friendly in Scene 1?", answerKeywords: ["yes"] },
        { question: "Is Sofia serious about the school project in Scene 2?", answerKeywords: ["yes"] },
        { question: "What is Sofia like when she helps Leo study for the test in Scene 3?", answerKeywords: ["smart", "kind"] },
        { question: "Is Sofia unfriendly during the argument in Scene 4?", answerKeywords: ["yes"] },
        { question: "Where are Leo and Sofia in Scene 6? Is the place interesting?", answerKeywords: ["market", "trip", "interesting"] },
        { question: "Is Sofia slim and pleasant in Scene 7?", answerKeywords: ["yes"] },
        { question: "Are Leo and Sofia good-looking in Scene 10?", answerKeywords: ["yes"] },
        { question: "Is their dog cute?", answerKeywords: ["yes"] }
    ];

    // --- LOGIC ---
    const unscrambleSection = document.getElementById('unscramble-section');
    const quizSection = document.getElementById('quiz-section');

    /**
     * Normalizes a string for comparison (lowercase, trims whitespace, removes punctuation).
     * @param {string} str The string to normalize.
     * @returns {string} The normalized string.
     */
    function normalizeString(str) {
        if (typeof str !== 'string') return '';
        return str.toLowerCase().trim().replace(/[?.!,]/g, '');
    }

    /**
     * Handles the click event for any 'Check' button within a specified section.
     * @param {Event} e The click event.
     */
    function checkAnswer(e) {
        if (!e.target.matches('.check-btn')) return;

        const button = e.target;
        const type = button.dataset.type;
        const index = parseInt(button.dataset.index, 10);
        
        let feedbackText = '';
        let isCorrect = false;

        if (type === 'unscramble') {
            const data = unscrambleData[index];
            const userQuestion = document.getElementById(`unscramble-q-${index}`).value;
            const userAnswer = document.getElementById(`unscramble-a-${index}`).value;
            const feedbackEl = document.getElementById(`feedback-unscramble-${index}`);

            const normalizedUserQ = normalizeString(userQuestion);
            const normalizedCorrectQ = normalizeString(data.correctQuestion);
            const normalizedUserA = normalizeString(userAnswer);

            if (normalizedUserQ === normalizedCorrectQ) {
                if (data.answerKeywords.some(keyword => normalizedUserA.includes(keyword))) {
                    feedbackText = 'Excellent! Both parts are correct.';
                    isCorrect = true;
                } else {
                    feedbackText = 'Your question is correct, but check your answer about the story.';
                }
            } else {
                feedbackText = 'Not quite. Please check the word order of your question.';
            }
            updateFeedback(feedbackEl, feedbackText, isCorrect);

        } else if (type === 'quiz') {
            const data = quizData[index];
            const userAnswer = document.getElementById(`quiz-a-${index}`).value;
            const feedbackEl = document.getElementById(`feedback-quiz-${index}`);
            
            const normalizedUserA = normalizeString(userAnswer);

            if (data.answerKeywords.some(keyword => normalizedUserA.includes(keyword))) {
                feedbackText = 'Correct!';
                isCorrect = true;
            } else {
                feedbackText = 'Incorrect. Try reading the story again!';
            }
            updateFeedback(feedbackEl, feedbackText, isCorrect);
        }
    }

    /**
     * Updates the feedback element with a message and styles it for correctness.
     * @param {HTMLElement} element The feedback element to update.
     * @param {string} text The message to display.
     * @param {boolean} isCorrect Whether the answer was correct.
     */
    function updateFeedback(element, text, isCorrect) {
        element.textContent = text;
        element.className = 'feedback-area visible'; // Make it visible
        if (isCorrect) {
            element.classList.add('feedback-correct');
            element.classList.remove('feedback-incorrect');
        } else {
            element.classList.add('feedback-incorrect');
            element.classList.remove('feedback-correct');
        }
    }

    // --- INITIALIZATION ---
    // Attach listeners only if the sections exist on the page
    if (unscrambleSection) {
        unscrambleSection.addEventListener('click', checkAnswer);
    }
    if (quizSection) {
        quizSection.addEventListener('click', checkAnswer);
    }
});
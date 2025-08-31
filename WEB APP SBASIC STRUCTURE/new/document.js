document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const activityContainer = document.getElementById('preposition-activity');
    if (!activityContainer) {
        return; // Exit if the main container isn't found
    }

    const allInputs = activityContainer.querySelectorAll('.prep-input');
    const checkAnswersBtn = document.getElementById('check-answers-btn');
    const resetBtn = document.getElementById('reset-btn');
    const hintBtn = document.getElementById('hint-btn');
    const showAnswersBtn = document.getElementById('show-answers-btn');
    const feedbackContainer = document.getElementById('feedback-container');

    // --- Functions ---

    /**
     * Checks if all inputs are filled to enable the 'Check Answers' button.
     */
    const validateInputs = () => {
        const allFilled = Array.from(allInputs).every(input => input.value.trim() !== '');
        checkAnswersBtn.disabled = !allFilled;
    };

    /**
     * Checks the user's answers, provides feedback, and updates the UI state.
     */
    const checkAnswers = () => {
        let correctCount = 0;
        const totalCount = allInputs.length;

        allInputs.forEach(input => {
            const userAnswer = input.value.trim().toLowerCase();
            // Get correct answers, split by comma for alternatives (e.g., "from,to")
            const correctAnswers = input.dataset.correctAnswer.toLowerCase().split(',');

            // Clear previous feedback
            input.classList.remove('correct', 'incorrect');

            if (correctAnswers.includes(userAnswer)) {
                input.classList.add('correct');
                correctCount++;
            } else {
                input.classList.add('incorrect');
            }
            input.disabled = true; // Disable input after checking
        });

        // Display score
        feedbackContainer.textContent = `You got ${correctCount} out of ${totalCount} correct.`;
        feedbackContainer.className = (correctCount === totalCount) ? 'feedback-correct' : 'feedback-incorrect';

        // Toggle button visibility
        checkAnswersBtn.style.display = 'none';
        resetBtn.style.display = 'inline-block';
        hintBtn.style.display = 'none';
        showAnswersBtn.style.display = 'inline-block';
    };

    /**
     * Resets the activity to its initial state for another attempt.
     */
    const resetActivity = () => {
        allInputs.forEach(input => {
            input.value = '';
            input.disabled = false;
            input.classList.remove('correct', 'incorrect', 'hinted');
        });

        // Clear feedback message
        feedbackContainer.innerHTML = '';
        feedbackContainer.className = '';

        // Reset buttons
        checkAnswersBtn.style.display = 'inline-block';
        checkAnswersBtn.disabled = true;
        hintBtn.style.display = 'inline-block';
        hintBtn.disabled = false;
        resetBtn.style.display = 'none';
        showAnswersBtn.style.display = 'none';
    };

    /**
     * Finds one unsolved input, reveals its answer, and disables it.
     */
    const provideHint = () => {
        // Find the first input that is empty and not disabled.
        const unsolvedInput = Array.from(allInputs).find(input => {
            return !input.disabled && input.value.trim() === '';
        });

        if (unsolvedInput) {
            // The first answer in the list is considered the primary one
            const correctAnswer = unsolvedInput.dataset.correctAnswer.split(',')[0];
            unsolvedInput.value = correctAnswer;
            unsolvedInput.classList.add('hinted');
            unsolvedInput.disabled = true;

            hintBtn.disabled = true; // Make the hint button one-time use
            validateInputs(); // Re-check if all inputs are now filled
        }
    };

    /**
     * Fills in all correct answers and disables the inputs.
     */
    const showAnswers = () => {
        allInputs.forEach(input => {
            // The first answer in the list is considered the primary one
            const correctAnswer = input.dataset.correctAnswer.split(',')[0];
            input.value = correctAnswer;
            input.classList.remove('incorrect');
            input.classList.add('correct');
            input.disabled = true;
        });
        // Hide the "Show Answers" and "Try Again" buttons as the activity is now complete
        showAnswersBtn.style.display = 'none';
        resetBtn.style.display = 'none';
        feedbackContainer.textContent = 'All answers have been revealed.';
        feedbackContainer.className = 'feedback-correct';
    };

    /**
     * Initializes the activity by setting up event listeners.
     */
    const init = () => {
        // Use event delegation for input validation
        activityContainer.addEventListener('input', (event) => {
            if (event.target.classList.contains('prep-input')) {
                validateInputs();
            }
        });

        // Add keyup listener for auto-tabbing to the next input
        activityContainer.addEventListener('keyup', (event) => {
            // Ensure the event came from one of our input fields
            if (event.target.classList.contains('prep-input')) {
                // Move to the next input when the user presses Space or Enter
                if (event.key === ' ' || event.key === 'Enter') {
                    // Stop the space/enter from being typed into the input field
                    event.preventDefault();

                    const currentInput = event.target;
                    // Clean up the input value in case a space was added before the event fired
                    currentInput.value = currentInput.value.trim();

                    const inputsArray = Array.from(allInputs);
                    const currentIndex = inputsArray.indexOf(currentInput);
                    const nextInput = inputsArray[currentIndex + 1];

                    // If there is a next input, move focus to it
                    if (nextInput) {
                        nextInput.focus();
                    }
                }
            }
        });

        checkAnswersBtn.addEventListener('click', checkAnswers);
        resetBtn.addEventListener('click', resetActivity);
        hintBtn.addEventListener('click', provideHint);
        showAnswersBtn.addEventListener('click', showAnswers);
    };

    // --- Initialization ---
    init();
});
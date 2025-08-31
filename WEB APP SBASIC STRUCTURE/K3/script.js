function resolveGame() {
    // ... (keep existing code to get lieIndex and lieSentence)

    const guessBubble = document.createElement('div');
    guessBubble.className = 'chat-bubble app-bubble';
    guessBubble.innerHTML = `I think your lie is: <strong>"${lieSentence}"</strong><br>Am I right?`;
    
    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.gap = '0.5rem';
    buttonContainer.style.alignSelf = 'center';
    buttonContainer.style.marginTop = '1rem';

    const yesBtn = document.createElement('button');
    yesBtn.textContent = 'Yes, you got it!';
    yesBtn.className = 'btn btn-primary btn-small';

    const noBtn = document.createElement('button');
    noBtn.textContent = 'Nope, try again!';
    noBtn.className = 'btn btn-secondary btn-small';

    yesBtn.addEventListener('click', () => {
        buttonContainer.remove();
        // ... (current logic for a correct guess)
    });

    noBtn.addEventListener('click', () => {
        buttonContainer.remove();
        const oopsBubble = document.createElement('div');
        oopsBubble.className = 'chat-bubble app-bubble';
        oopsBubble.textContent = 'Oh, you tricked me! Well done. That must mean your lie was one of the other sentences.';
        interactionArea.appendChild(oopsBubble);
        setTimeout(displayTeacherTip, 2000);
    });
    
    buttonContainer.appendChild(yesBtn);
    buttonContainer.appendChild(noBtn);
    interactionArea.appendChild(guessBubble);
    interactionArea.appendChild(buttonContainer);
}
const actionPhrasesWithFollowUps = [
    { 
        phrase: "read a book", 
        followUpQuestions: ["..."], 
        tipCategory: "past-tense" 
    },
    // ... etc
];

const teacherTips = {
    "past-tense": "Pro Tip: When talking about finished actions...",
    "habits": "Remember: For regular habits, the simple present tense is perfect!...",
    // ... etc
};
document.addEventListener('DOMContentLoaded', () => {

    // --- DATA STRUCTURES (FULLY POPULATED) ---
    const actionPhrasesWithFollowUps = [
        { phrase: "read a book", followUpQuestions: ["What kind of book was it?", "Did you like it?", "Where do you usually read?"] },
        { phrase: "meet a friend for coffee", followUpQuestions: ["Who did you meet?", "Where did you go for coffee?", "Was the coffee good?"] },
        { phrase: "sing a song", followUpQuestions: ["What song did you sing?", "Do you like singing?", "Do you sing in the shower?"] },
        { phrase: "ride a bike", followUpQuestions: ["Where did you go?", "Was it fun?", "Do you have your own bike?"] },
        { phrase: "play video games", followUpQuestions: ["What game did you play?", "Did you win?", "Who did you play with?"] },
        { phrase: "watch a movie", followUpQuestions: ["What movie did you see?", "Was it a good movie?", "Did you eat popcorn?"] },
        { phrase: "listen to music", followUpQuestions: ["What kind of music do you like?", "Who is your favorite singer?", "Do you use headphones?"] },
        { phrase: "cook dinner", followUpQuestions: ["What did you make?", "Was it delicious?", "Do you enjoy cooking?"] },
        { phrase: "drive a car", followUpQuestions: ["Where did you drive to?", "Do you like driving?", "What color is the car?"] },
        { phrase: "take a photo", followUpQuestions: ["What did you take a photo of?", "Do you like photography?", "Do you use a camera or your phone?"] },
        { phrase: "write an email", followUpQuestions: ["Who did you write to?", "Was it for work or for fun?", "Was it a long email?"] },
        { phrase: "study English", followUpQuestions: ["What did you study today?", "Is it difficult or easy?", "How long did you study for?"] },
        { phrase: "drink coffee", followUpQuestions: ["Do you drink it with milk?", "How many cups do you drink a day?", "Do you drink it in the morning?"] },
        { phrase: "clean my room", followUpQuestions: ["How long did it take?", "Do you like cleaning?", "Is your room very clean now?"] },
        { phrase: "go shopping", followUpQuestions: ["What did you buy?", "Where did you go shopping?", "Did you spend a lot of money?"] },
        { phrase: "use a computer", followUpQuestions: ["Was it for work or for fun?", "What did you do on the computer?", "Was it a laptop or a desktop?"] },
        { phrase: "brush my teeth", followUpQuestions: ["Do you do this every day?", "Do you do it in the morning or at night?", "What flavor is your toothpaste?"] },
        { phrase: "talk to my teacher", followUpQuestions: ["What did you talk about?", "Was the teacher helpful?", "Did you ask a question?"] },
        { phrase: "wait for a bus", followUpQuestions: ["How long did you wait?", "Was the bus late?", "Where were you going?"] },
        { phrase: "buy a ticket", followUpQuestions: ["A ticket for what?", "Was it expensive?", "Where did you buy it?"] },
        { phrase: "travel by plane", followUpQuestions: ["Where did you go?", "Was it a long flight?", "Do you like flying?"] },
        { phrase: "walk in the park", followUpQuestions: ["Which park did you go to?", "Did you see any dogs?", "Was the weather nice?"] },
        { phrase: "wake up early", followUpQuestions: ["What time did you wake up?", "Why did you wake up early?", "Are you tired now?"] },
        { phrase: "draw a picture", followUpQuestions: ["What did you draw?", "Do you like to draw?", "What colors did you use?"] }
    ];

    const teacherTips = [
        "Pro Tip: When talking about finished actions (like yesterday or last week), we often use the Past Tense. For example, 'help' becomes 'helped.' Keep practicing!",
        "Remember: For regular habits, the simple present tense is perfect! For example, 'I drink coffee every morning.' Great work!",
        "Good job! Many English sentences follow a Subject-Verb-Object pattern, like 'I (Subject) play (Verb) games (Object).'",
        "Fantastic sentences! To talk about future plans, you can use 'going to' or 'will'. For example, 'I am going to watch a movie tomorrow.'",
        "To make a negative sentence for most actions, you can use 'do not' or 'don't'. For example, 'I like coffee' becomes 'I don't like coffee.' You're doing great!",
        "Nice work! Remember to use 'a' before a word starting with a consonant sound (a book) and 'an' before a vowel sound (an email).",
        "Tip for Time: We often use 'on' for days (on Monday), 'at' for times (at 7 PM), and 'in' for months or years (in July). Keep up the fantastic effort!"
    ];

    // --- DOM ELEMENTS ---
    const form = document.getElementById('game-form');
    const actionSelects = document.querySelectorAll('.action-select');
    const sentenceInputs = document.querySelectorAll('.sentence-input');
    const lieRadios = document.querySelectorAll('input[name="lie"]');
    const submitBtn = document.getElementById('submit-btn');
    const interactionArea = document.getElementById('interaction-area');
    const tipArea = document.getElementById('tip-area');

    // --- GAME LOGIC ---

    /**
     * Creates a complete chat message with avatar and bubble.
     * @param {string} text - The text or HTML content for the bubble.
     * @param {'app' | 'user'} sender - The sender of the message.
     * @param {boolean} isHTML - Whether the text content should be treated as HTML.
     * @returns {HTMLElement} The complete message element.
     */
    function createChatMessage(text, sender, isHTML = false) {
        const messageWrapper = document.createElement('div');
        messageWrapper.className = `chat-message ${sender}-message`;

        const avatar = document.createElement('div');
        avatar.className = `avatar avatar-${sender}`;

        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${sender}-bubble`;
        
        if (isHTML) {
            bubble.innerHTML = text;
        } else {
            bubble.textContent = text;
        }

        messageWrapper.appendChild(avatar);
        messageWrapper.appendChild(bubble);
        
        return messageWrapper;
    }

    function initializeGame() {
        updateDropdowns();
        form.addEventListener('input', checkFormValidity);
        form.addEventListener('submit', handleFormSubmit);
    }

    function updateDropdowns() {
        const selectedValues = Array.from(actionSelects).map(select => select.value);
        actionSelects.forEach((currentSelect, index) => {
            const currentValue = selectedValues[index];
            currentSelect.innerHTML = '<option value="">-- Select an action --</option>';
            
            actionPhrasesWithFollowUps.forEach(action => {
                if (!selectedValues.includes(action.phrase) || action.phrase === currentValue) {
                    const option = document.createElement('option');
                    option.value = action.phrase;
                    option.textContent = action.phrase;
                    currentSelect.appendChild(option);
                }
            });
            currentSelect.value = currentValue;
        });
    }

    function checkFormValidity() {
        const allActionsSelected = Array.from(actionSelects).every(s => s.value !== '');
        const allSentencesWritten = Array.from(sentenceInputs).every(i => i.value.trim() !== '');
        const lieSelected = document.querySelector('input[name="lie"]:checked') !== null;
        
        submitBtn.disabled = !(allActionsSelected && allSentencesWritten && lieSelected);
    }

    function handleFormSubmit(e) {
        e.preventDefault();
        form.style.display = 'none';
        interactionArea.classList.remove('hidden');
        interactionArea.innerHTML = ''; // Clear previous content

        const initialMessage = createChatMessage("Hmm, interesting! Let me ask a question about one of your true sentences...", 'app');
        interactionArea.appendChild(initialMessage);
        
        setTimeout(displayFollowUpQuestion, 2000);
    }

    function displayFollowUpQuestion() {
        // Clear any existing response forms
        if (document.getElementById('ccq-response-form')) {
            document.getElementById('ccq-response-form').remove();
        }

        const lieIndex = parseInt(document.querySelector('input[name="lie"]:checked').value, 10);
        const trueIndices = [0, 1, 2].filter(i => i !== lieIndex);
        const questionIndex = trueIndices[Math.floor(Math.random() * trueIndices.length)];
        const actionPhrase = actionSelects[questionIndex].value;
        const actionData = actionPhrasesWithFollowUps.find(a => a.phrase === actionPhrase);
        if (!actionData) return;

        const followUpQuestion = actionData.followUpQuestions[Math.floor(Math.random() * actionData.followUpQuestions.length)];
        
        const questionMessage = createChatMessage(followUpQuestion, 'app');
        interactionArea.appendChild(questionMessage);
        
        const responseForm = document.createElement('form');
        responseForm.id = 'ccq-response-form';
        responseForm.innerHTML = `
            <input type="text" id="ccq-response-input" placeholder="Your answer..." required>
            <button type="submit" class="btn btn-secondary btn-small">Answer</button>
        `;
        
        responseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const answerInput = document.getElementById('ccq-response-input');
            if (answerInput.value.trim() === '') return;
            handleCcqResponse(answerInput.value);
        });

        interactionArea.appendChild(responseForm);
        document.getElementById('ccq-response-input').focus();
    }

    function handleCcqResponse(answer) {
        if (document.getElementById('ccq-response-form')) {
            document.getElementById('ccq-response-form').remove();
        }
        
        const userMessage = createChatMessage(answer, 'user');
        interactionArea.appendChild(userMessage);

        // Display typing indicator using the new structure
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'chat-message app-message';
        typingIndicator.innerHTML = `
            <div class="avatar avatar-app"></div>
            <div class="chat-bubble app-bubble typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        interactionArea.appendChild(typingIndicator);

        // Scroll to bottom to show new elements
        interactionArea.scrollTop = interactionArea.scrollHeight;

        setTimeout(() => {
            typingIndicator.remove();
            resolveGame();
        }, 2000);
    }

    function resolveGame() {
        const lieIndex = parseInt(document.querySelector('input[name="lie"]:checked').value, 10);
        const lieSentence = sentenceInputs[lieIndex].value;

        const guessMessage = createChatMessage(`I think your lie is: <strong>"${lieSentence}"</strong><br>Am I right?`, 'app', true);
        
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'response-buttons'; // Use a class for styling
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '0.5rem';
        buttonContainer.style.alignSelf = 'stretch';
        buttonContainer.style.marginTop = '1rem';
        buttonContainer.style.marginLeft = '50px'; // Align with app bubbles

        const yesBtn = document.createElement('button');
        yesBtn.textContent = 'Yes, you got it!';
        yesBtn.className = 'btn btn-primary btn-small';

        const noBtn = document.createElement('button');
        noBtn.textContent = 'Nope, try again!';
        noBtn.className = 'btn btn-secondary btn-small';

        yesBtn.addEventListener('click', () => {
            buttonContainer.remove();
            const finalMessage = createChatMessage('Hooray! That was a good one! You communicated perfectly.', 'app');
            interactionArea.appendChild(finalMessage);
            setTimeout(displayTeacherTip, 1500);
        });

        noBtn.addEventListener('click', () => {
            buttonContainer.remove();
            const oopsMessage = createChatMessage('Oh, you tricked me! Well done.', 'app');
            interactionArea.appendChild(oopsMessage);
            setTimeout(displayTeacherTip, 2000);
        });
        
        buttonContainer.appendChild(yesBtn);
        buttonContainer.appendChild(noBtn);
        interactionArea.appendChild(guessMessage);
        interactionArea.appendChild(buttonContainer);
        interactionArea.scrollTop = interactionArea.scrollHeight;
    }

    function displayTeacherTip() {
        tipArea.classList.remove('hidden');
        const randomTip = teacherTips[Math.floor(Math.random() * teacherTips.length)];
        
        tipArea.innerHTML = `
            <div class="teacher-tip">
                <h3>Teacher's Tip</h3>
                <p>${randomTip}</p>
            </div>
            <button id="play-again-btn" class="btn btn-primary">Play Again</button>
        `;
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            form.style.display = 'flex';
            form.reset();
            submitBtn.disabled = true;
            interactionArea.innerHTML = '';
            interactionArea.classList.add('hidden');
            tipArea.innerHTML = '';
            tipArea.classList.add('hidden');
            // No need to call initializeGame() again if event listeners are on the form
        });
        interactionArea.scrollTop = interactionArea.scrollHeight;
    }

    // --- INITIALIZATION ---
    initializeGame();
});
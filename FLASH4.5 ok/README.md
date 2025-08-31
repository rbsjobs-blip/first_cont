// script.js

// --- CUSTOMIZATION GUIDANCE FOR TEACHERS (JavaScript) ---
// - Generally, teachers should not need to modify this file unless they are comfortable with JavaScript.
// - Most customizable text content is in the HTML (index.html) or managed through the app's UI.
// - Default messages for empty states or feedback *could* be changed here if not configurable via UI,
//   but it's preferable to manage these in the HTML or through UI settings where possible.
// - Advanced: If specific game logic needs minor tweaks (e.g., flip delay in memory game),
//   those constants might be found and adjusted carefully.

document.addEventListener('DOMContentLoaded', () => {
    // --- Global State & Configuration ---
    const DEFAULT_TTS_CONFIG = { voiceName: null, rate: 1, pitch: 1 };
    const LOCAL_STORAGE_KEY = 'interactiveLearningToolCardSets_v2.4_improved'; // Updated key for new features

    let cardSets = {};
    let activeSetName = null;
    let currentCards = [];
    let currentInstructions = "";
    let currentTtsConfig = { ...DEFAULT_TTS_CONFIG };
    let editingCardId = null; // For tracking the card being edited
    let flashcardReversed = false; // For flashcard reverse mode

    // const synth = window.speechSynthesis; // Not directly used if only Google TTS is active
    // let voices = []; // Browser voices, not used if only Google TTS is active
    let isSpeaking = false; // To prevent concurrent speech synthesis

    // Memory Game State
    let memoryGameState = {
        firstCardFlipped: null,
        secondCardFlipped: null,
        lockBoard: false,
        matchedPairsCount: 0,
        totalPairsInGame: 0,
    };

    const CONFIG = {
        SPEECH_CANCEL_RETRY_DELAY_MS: 100,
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

    // --- DOM Elements ---
    const creatorTabButton = document.getElementById('creatorTabButton');
    const flashcardTabButton = document.getElementById('flashcardTabButton');
    const memoryGameTabButton = document.getElementById('memoryGameTabButton');
    const creatorTab = document.getElementById('creatorTab');
    const flashcardTab = document.getElementById('flashcardTab');
    const memoryGameTab = document.getElementById('memoryGameTab');

    const newSetNameInput = document.getElementById('newSetName');
    const createNewSetButton = document.getElementById('createNewSetButton');
    const cardSetSelect = document.getElementById('cardSetSelect');
    const loadSetButton = document.getElementById('loadSetButton');
    const saveSetButton = document.getElementById('saveSetButton');
    const deleteSetButton = document.getElementById('deleteSetButton');
    const exportSetButton = document.getElementById('exportSetButton');
    const importSetButton = document.getElementById('importSetButton');
    const importSetFile = document.getElementById('importSetFile');
    const setManagementFeedback = document.getElementById('setManagementFeedback');
    const currentSetNameDisplay = document.getElementById('currentSetNameDisplay');

    const editingCardIdInput = document.getElementById('editingCardIdInput');
    const imageInput = document.getElementById('imageInput');
    const currentImagePreview = document.getElementById('currentImagePreview');
    const currentImageFilename = document.getElementById('currentImageFilename');
    const clearImageButton = document.getElementById('clearImageButton');
    const wordInput = document.getElementById('wordInput');
    const audioSourceFileRadio = document.getElementById('audioSourceFile');
    const audioSourceTTSRadio = document.getElementById('audioSourceTTS');
    const fileAudioGroup = document.getElementById('fileAudioGroup');
    const audioInput = document.getElementById('audioInput');
    const currentAudioFilename = document.getElementById('currentAudioFilename');
    const clearAudioButton = document.getElementById('clearAudioButton');
    const ttsAudioGroup = document.getElementById('ttsAudioGroup');
    const ttsVoiceSelect = document.getElementById('ttsVoice');
    const ttsRateInput = document.getElementById('ttsRate');
    const ttsPitchInput = document.getElementById('ttsPitch');
    const previewTTSButton = document.getElementById('previewTTSButton');
    const ttsFeedback = document.getElementById('ttsFeedback');
    const addOrUpdateCardButton = document.getElementById('addOrUpdateCardButton');
    const cardCreationFeedback = document.getElementById('cardCreationFeedback');

    const ttsRateValueDisplay = document.getElementById('ttsRateValueDisplay');
    const ttsPitchValueDisplay = document.getElementById('ttsPitchValueDisplay');

    const setInstructionsInput = document.getElementById('setInstructionsInput');
    const createdCardsListDiv = document.getElementById('createdCardsList');
    const noCardsInSetMessage = document.getElementById('noCardsInSetMessage');

    const flashcardInstructionsDisplay = document.getElementById('flashcardInstructionsDisplay');
    const flipAllButton = document.getElementById('flipAllButton');
    const shuffleDeckButton = document.getElementById('shuffleDeckButton');
    const reverseFlashcardsToggle = document.getElementById('reverseFlashcardsToggle');
    const flashcardContainer = document.getElementById('flashcardContainer');
    const flashcardEmptyMessage = flashcardContainer ? flashcardContainer.querySelector('.empty-message') : null;

    const memoryGameInstructionsDisplay = document.getElementById('memoryGameInstructionsDisplay');
    const memoryGameDifficultySelect = document.getElementById('memoryGameDifficulty');
    const newMemoryGameButton = document.getElementById('newMemoryGameButton');
    const memoryGameFeedback = document.getElementById('memoryGameFeedback');
    const memoryGameContainer = document.getElementById('memoryGameContainer');
    const memoryGameEmptyMessage = memoryGameContainer ? memoryGameContainer.querySelector('.empty-message') : null;

    const activeSetDisplayElements = document.querySelectorAll('.activeSetDisplay');
    const currentYearSpan = document.getElementById('currentYear');

    // --- Google TTS API Integration ---
    let GOOGLE_TTS_API_KEY = "AIzaSyCkq0J59CMlqdhLq4UvnqXzrmTgwXF57cI"; // SUBSTITUA PELA SUA CHAVE REAL
    let googleVoices = []; // To store voices fetched from Google API


    function initializeApp() {
        console.log("Initializing Interactive Learning Tool v2.5 (Google TTS Integration)...");
        if (currentYearSpan) currentYearSpan.textContent = new Date().getFullYear();

        setupEventListeners();
        populateGoogleVoiceList(); // Changed to populate Google voices

        loadCardSetsFromLocalStorage();
        updateSetSelectorDropdown();

        if (Object.keys(cardSets).length > 0) {
            const firstSetName = Object.keys(cardSets)[0];
            if (firstSetName && cardSetSelect) cardSetSelect.value = firstSetName;
            loadSet(firstSetName);
        } else {
            displayActiveSetName();
            updateCreatorCardListView();
            if(setInstructionsInput) setInstructionsInput.value = "";
            resetTTSControlsToSetDefault();
            disableStudyAndGameTabs(true);
            updateSetActionButtonsState(false);
            if (ttsRateValueDisplay) ttsRateValueDisplay.textContent = DEFAULT_TTS_CONFIG.rate;
            if (ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = DEFAULT_TTS_CONFIG.pitch;
        }
        switchTab('creatorTab');
        updateAudioOptionVisibility();
        console.log("App Initialized.");
    }

    function setupEventListeners() {
        if (creatorTabButton) creatorTabButton.addEventListener('click', () => switchTab('creatorTab'));
        if (flashcardTabButton) {
            flashcardTabButton.addEventListener('click', () => {
                if (activeSetName && currentCards.length > 0) switchTab('flashcardTab');
                else provideFeedback(setManagementFeedback, "Please load or create a set with cards first.", "info");
            });
        }
        if (memoryGameTabButton) {
            memoryGameTabButton.addEventListener('click', () => {
                if (activeSetName && currentCards.length >= 2) switchTab('memoryGameTab');
                else provideFeedback(setManagementFeedback, "Please load or create a set with at least 2 cards for the memory game.", "info");
            });
        }

        if (createNewSetButton) createNewSetButton.addEventListener('click', handleCreateNewSet);
        if (loadSetButton) loadSetButton.addEventListener('click', handleLoadSelectedSet);
        if (saveSetButton) saveSetButton.addEventListener('click', handleSaveCurrentSet);
        if (deleteSetButton) deleteSetButton.addEventListener('click', handleDeleteCurrentSet);
        if (exportSetButton) exportSetButton.addEventListener('click', handleExportSet);
        if (importSetButton) importSetButton.addEventListener('click', () => importSetFile.click());
        if (importSetFile) importSetFile.addEventListener('change', handleImportSetFileChange);

        if (setInstructionsInput) {
            setInstructionsInput.addEventListener('input', (e) => {
                if (activeSetName) {
                    currentInstructions = e.target.value;
                }
            });
        }

        if (addOrUpdateCardButton) addOrUpdateCardButton.addEventListener('click', handleAddOrUpdateCard);
        if (createdCardsListDiv) {
            createdCardsListDiv.addEventListener('click', (event) => {
                if (event.target.closest('.delete-card-btn')) {
                    handleDeleteCardFromList(event);
                } else if (event.target.closest('.edit-card-btn')) {
                    handleEditCardFromList(event);
                }
            });
        }

        document.querySelectorAll('input[name="audioSource"]').forEach(radio => {
            radio.addEventListener('change', updateAudioOptionVisibility);
        });
        if (previewTTSButton) previewTTSButton.addEventListener('click', handlePreviewTTS);

        if (ttsRateInput) {
            ttsRateInput.addEventListener('input', () => {
                if(currentTtsConfig) currentTtsConfig.rate = parseFloat(ttsRateInput.value);
                if (ttsRateValueDisplay) ttsRateValueDisplay.textContent = ttsRateInput.value;
            });
        }
        if (ttsPitchInput) {
            ttsPitchInput.addEventListener('input', () => {
                if(currentTtsConfig) currentTtsConfig.pitch = parseFloat(ttsPitchInput.value);
                if (ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = ttsPitchInput.value;
            });
        }
        if (ttsVoiceSelect) {
            ttsVoiceSelect.addEventListener('change', (event) => {
                if(currentTtsConfig) currentTtsConfig.voiceName = event.target.value;
            });
        }

        if (clearImageButton) clearImageButton.addEventListener('click', handleClearImage);
        if (clearAudioButton) clearAudioButton.addEventListener('click', handleClearAudio);

        if (imageInput && clearImageButton) {
            imageInput.addEventListener('change', () => {
                const hasFile = imageInput.files.length > 0;
                clearImageButton.style.display = hasFile ? 'inline-block' : 'none';
                if (hasFile && currentImageFilename) {
                    currentImageFilename.textContent = imageInput.files[0].name;
                } else if (currentImageFilename && !editingCardId && !imageInput.files.length) {
                    currentImageFilename.textContent = "";
                }
            });
        }
        if (audioInput && clearAudioButton) {
            audioInput.addEventListener('change', () => {
                const hasFile = audioInput.files.length > 0;
                clearAudioButton.style.display = hasFile ? 'inline-block' : 'none';
                if (hasFile && currentAudioFilename) {
                    currentAudioFilename.textContent = audioInput.files[0].name;
                } else if (currentAudioFilename && !editingCardId && !audioInput.files.length) {
                    currentAudioFilename.textContent = "";
                }
            });
        }

        if (flipAllButton) flipAllButton.addEventListener('click', flipAllFlashcards);
        if (shuffleDeckButton) shuffleDeckButton.addEventListener('click', shuffleAndRenderFlashcards);
        if (reverseFlashcardsToggle) reverseFlashcardsToggle.addEventListener('change', toggleReverseFlashcards);

        if (newMemoryGameButton) newMemoryGameButton.addEventListener('click', startNewMemoryGame);
        if (memoryGameDifficultySelect) memoryGameDifficultySelect.addEventListener('change', startNewMemoryGame);

        window.addEventListener('beforeunload', () => {
            // Stop any ongoing browser speech synthesis
            const synth = window.speechSynthesis;
            if (synth && synth.speaking) {
                isSpeaking = false;
                synth.cancel();
            }
            // Note: Stopping API-based audio playback on beforeunload is more complex
            // as it might involve an <audio> element that needs to be paused/reset.
            // For simplicity, this example focuses on the browser's synth.
        });
    }

    function switchTab(tabIdToActivate) {
        // Stop any ongoing browser speech synthesis
        const synth = window.speechSynthesis;
        if (synth && synth.speaking) {
            isSpeaking = false;
            synth.cancel();
        }
        resetCardCreationForm();

        [creatorTab, flashcardTab, memoryGameTab].forEach(tab => {
            if (tab) {
                tab.classList.remove('active');
                tab.setAttribute('aria-hidden', 'true');
            }
        });
        [creatorTabButton, flashcardTabButton, memoryGameTabButton].forEach(button => {
            if (button) {
                button.classList.remove('active');
                button.setAttribute('aria-selected', 'false');
            }
        });

        const tabToShow = document.getElementById(tabIdToActivate);
        const buttonToActivate = document.getElementById(tabIdToActivate + 'Button');

        if (tabToShow) {
            tabToShow.classList.add('active');
            tabToShow.setAttribute('aria-hidden', 'false');
            if (tabIdToActivate === 'flashcardTab' && activeSetName) renderFlashcardView();
            if (tabIdToActivate === 'memoryGameTab' && activeSetName) startNewMemoryGame();
        }
        if (buttonToActivate) {
            buttonToActivate.classList.add('active');
            buttonToActivate.setAttribute('aria-selected', 'true');
        }
    }
    function disableStudyAndGameTabs(isDisabled) {
        if (flashcardTabButton) {
            flashcardTabButton.disabled = isDisabled;
            flashcardTabButton.setAttribute('aria-disabled', String(isDisabled));
        }
        if (memoryGameTabButton) {
            memoryGameTabButton.disabled = isDisabled;
            memoryGameTabButton.setAttribute('aria-disabled', String(isDisabled));
        }
    }

    function updateSetActionButtonsState(isSetActive) {
        if (saveSetButton) saveSetButton.disabled = !isSetActive;
        if (deleteSetButton) deleteSetButton.disabled = !isSetActive;
        if (exportSetButton) exportSetButton.disabled = !isSetActive;
    }

    function handleCreateNewSet() {
        if (!newSetNameInput || !setManagementFeedback || !cardSetSelect || !setInstructionsInput) return;
        resetCardCreationForm();

        const setName = newSetNameInput.value.trim();
        if (!setName) {
            provideFeedback(setManagementFeedback, "Please enter a name for the new set.", "error");
            return;
        }
        if (cardSets[setName]) {
            provideFeedback(setManagementFeedback, `A set named "${setName}" already exists. Choose a different name.`, "error");
            return;
        }
        activeSetName = setName;
        currentCards = [];
        currentInstructions = "";
        currentTtsConfig = { ...DEFAULT_TTS_CONFIG };

        cardSets[activeSetName] = { cards: currentCards, instructions: currentInstructions, ttsConfig: currentTtsConfig };

        updateSetSelectorDropdown();
        if(cardSetSelect) cardSetSelect.value = activeSetName;
        displayActiveSetName();
        updateCreatorCardListView();
        if(setInstructionsInput) setInstructionsInput.value = "";
        resetTTSControlsToSetDefault();
        if(newSetNameInput) newSetNameInput.value = "";
        provideFeedback(setManagementFeedback, `Set "${activeSetName}" created. Add cards and instructions, then save.`, "success");
        disableStudyAndGameTabs(true);
        updateSetActionButtonsState(true);
    }

    function handleLoadSelectedSet() {
        if (!cardSetSelect || !setManagementFeedback) return;
        resetCardCreationForm();
        const setName = cardSetSelect.value;
        if (setName && cardSets[setName]) {
            loadSet(setName);
        } else {
            provideFeedback(setManagementFeedback, "Please select a valid set to load.", "error");
        }
    }

    function loadSet(setName) {
        if (!setManagementFeedback || !setInstructionsInput) return;
        resetCardCreationForm();

        if (!cardSets[setName]) {
            provideFeedback(setManagementFeedback, `Set "${setName}" not found.`, "error");
            activeSetName = null;
            currentCards = [];
            currentInstructions = "";
            currentTtsConfig = { ...DEFAULT_TTS_CONFIG };
            displayActiveSetName();
            updateCreatorCardListView();
            if(setInstructionsInput) setInstructionsInput.value = "";
            resetTTSControlsToSetDefault();
            disableStudyAndGameTabs(true);
            updateSetActionButtonsState(false);
            return;
        }
        activeSetName = setName;
        const setData = cardSets[activeSetName];
        currentCards = setData.cards ? JSON.parse(JSON.stringify(setData.cards)) : []; // Deep copy
        currentInstructions = setData.instructions || "";
        currentTtsConfig = { ...DEFAULT_TTS_CONFIG, ...(setData.ttsConfig || {}) };

        displayActiveSetName();
        updateCreatorCardListView();
        if(setInstructionsInput) setInstructionsInput.value = currentInstructions;
        resetTTSControlsToSetDefault();
        provideFeedback(setManagementFeedback, `Set "${activeSetName}" loaded.`, "info");

        const hasEnoughCardsForFlashcards = currentCards.length > 0;
        const hasEnoughCardsForMemory = currentCards.length >= 2;
        disableStudyAndGameTabs(!hasEnoughCardsForFlashcards);
        if (memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;

        updateSetActionButtonsState(true);
    }

    function resetTTSControlsToSetDefault() {
        if (ttsRateInput) ttsRateInput.value = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchInput) ttsPitchInput.value = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;
        if (ttsRateValueDisplay) ttsRateValueDisplay.textContent = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;

        if (ttsVoiceSelect && (googleVoices.length > 0 || (window.speechSynthesis && window.speechSynthesis.getVoices().length > 0) ) ) {
            const availableVoices = googleVoices.length > 0 ? googleVoices.map(v => v.name) : (window.speechSynthesis ? window.speechSynthesis.getVoices().map(v => v.name) : []);
            if (currentTtsConfig.voiceName && availableVoices.includes(currentTtsConfig.voiceName)) {
                ttsVoiceSelect.value = currentTtsConfig.voiceName;
            } else if (ttsVoiceSelect.options.length > 0) {
                ttsVoiceSelect.selectedIndex = 0;
                currentTtsConfig.voiceName = ttsVoiceSelect.value;
            }
        } else if (ttsVoiceSelect && ttsVoiceSelect.options.length > 0) {
             ttsVoiceSelect.selectedIndex = 0;
             currentTtsConfig.voiceName = ttsVoiceSelect.value;
        }
    }

    function handleSaveCurrentSet() {
        if (!setManagementFeedback) return;
        if (!activeSetName) {
            provideFeedback(setManagementFeedback, "No active set to save. Please create or load a set first.", "error");
            return;
        }
        if (editingCardId) {
            provideFeedback(cardCreationFeedback, "Please finish editing the current card (Update or cancel by reloading set) before saving the set.", "warning");
            return;
        }

        if (ttsVoiceSelect) currentTtsConfig.voiceName = ttsVoiceSelect.value;
        if (ttsRateInput) currentTtsConfig.rate = parseFloat(ttsRateInput.value);
        if (ttsPitchInput) currentTtsConfig.pitch = parseFloat(ttsPitchInput.value);

        cardSets[activeSetName] = {
            cards: JSON.parse(JSON.stringify(currentCards)),
            instructions: currentInstructions,
            ttsConfig: { ...currentTtsConfig }
        };
        saveCardSetsToLocalStorage();
    }

    function handleDeleteCurrentSet() {
        if (!setManagementFeedback || !cardSetSelect || !setInstructionsInput) return;
        resetCardCreationForm();

        if (!activeSetName) {
            provideFeedback(setManagementFeedback, "No active set to delete.", "error");
            return;
        }
        if (confirm(`Are you sure you want to delete the set "${activeSetName}"? This cannot be undone.`)) {
            const deletedSetName = activeSetName;
            delete cardSets[activeSetName];

            activeSetName = null;
            currentCards = [];
            currentInstructions = "";
            currentTtsConfig = { ...DEFAULT_TTS_CONFIG };

            saveCardSetsToLocalStorage(false);
            updateSetSelectorDropdown();

            const remainingSetNames = Object.keys(cardSets);
            if (remainingSetNames.length > 0) {
                if(cardSetSelect) cardSetSelect.value = remainingSetNames[0];
                loadSet(remainingSetNames[0]);
            } else {
                displayActiveSetName();
                updateCreatorCardListView();
                if(setInstructionsInput) setInstructionsInput.value = "";
                resetTTSControlsToSetDefault();
                disableStudyAndGameTabs(true);
                updateSetActionButtonsState(false);
            }
            provideFeedback(setManagementFeedback, `Set "${deletedSetName}" deleted.`, "info");
        }
    }

    function handleExportSet() {
        if (!activeSetName || !cardSets[activeSetName]) {
            provideFeedback(setManagementFeedback, "No active set loaded to export.", "error");
            return;
        }
        if (editingCardId) {
             provideFeedback(cardCreationFeedback, "Please finish editing the current card before exporting.", "warning");
            return;
        }

        const setData = cardSets[activeSetName];
        const jsonString = JSON.stringify(setData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeSetName.replace(/[^a-z0-9]/gi, '_')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        provideFeedback(setManagementFeedback, `Set "${activeSetName}" exported.`, "success");
    }
    function disableStudyAndGameTabs(isDisabled) {
        if (flashcardTabButton) {
            flashcardTabButton.disabled = isDisabled;
            flashcardTabButton.setAttribute('aria-disabled', String(isDisabled));
        }
        if (memoryGameTabButton) {
            memoryGameTabButton.disabled = isDisabled;
            memoryGameTabButton.setAttribute('aria-disabled', String(isDisabled));
        }
    }

    function updateSetActionButtonsState(isSetActive) {
        if (saveSetButton) saveSetButton.disabled = !isSetActive;
        if (deleteSetButton) deleteSetButton.disabled = !isSetActive;
        if (exportSetButton) exportSetButton.disabled = !isSetActive;
    }

    function handleCreateNewSet() {
        if (!newSetNameInput || !setManagementFeedback || !cardSetSelect || !setInstructionsInput) return;
        resetCardCreationForm();

        const setName = newSetNameInput.value.trim();
        if (!setName) {
            provideFeedback(setManagementFeedback, "Please enter a name for the new set.", "error");
            return;
        }
        if (cardSets[setName]) {
            provideFeedback(setManagementFeedback, `A set named "${setName}" already exists. Choose a different name.`, "error");
            return;
        }
        activeSetName = setName;
        currentCards = [];
        currentInstructions = "";
        currentTtsConfig = { ...DEFAULT_TTS_CONFIG };

        cardSets[activeSetName] = { cards: currentCards, instructions: currentInstructions, ttsConfig: currentTtsConfig };

        updateSetSelectorDropdown();
        if(cardSetSelect) cardSetSelect.value = activeSetName;
        displayActiveSetName();
        updateCreatorCardListView();
        if(setInstructionsInput) setInstructionsInput.value = "";
        resetTTSControlsToSetDefault();
        if(newSetNameInput) newSetNameInput.value = "";
        provideFeedback(setManagementFeedback, `Set "${activeSetName}" created. Add cards and instructions, then save.`, "success");
        disableStudyAndGameTabs(true);
        updateSetActionButtonsState(true);
    }

    function handleLoadSelectedSet() {
        if (!cardSetSelect || !setManagementFeedback) return;
        resetCardCreationForm();
        const setName = cardSetSelect.value;
        if (setName && cardSets[setName]) {
            loadSet(setName);
        } else {
            provideFeedback(setManagementFeedback, "Please select a valid set to load.", "error");
        }
    }

    function loadSet(setName) {
        if (!setManagementFeedback || !setInstructionsInput) return;
        resetCardCreationForm();

        if (!cardSets[setName]) {
            provideFeedback(setManagementFeedback, `Set "${setName}" not found.`, "error");
            activeSetName = null;
            currentCards = [];
            currentInstructions = "";
            currentTtsConfig = { ...DEFAULT_TTS_CONFIG };
            displayActiveSetName();
            updateCreatorCardListView();
            if(setInstructionsInput) setInstructionsInput.value = "";
            resetTTSControlsToSetDefault();
            disableStudyAndGameTabs(true);
            updateSetActionButtonsState(false);
            return;
        }
        activeSetName = setName;
        const setData = cardSets[activeSetName];
        currentCards = setData.cards ? JSON.parse(JSON.stringify(setData.cards)) : []; // Deep copy
        currentInstructions = setData.instructions || "";
        currentTtsConfig = { ...DEFAULT_TTS_CONFIG, ...(setData.ttsConfig || {}) };

        displayActiveSetName();
        updateCreatorCardListView();
        if(setInstructionsInput) setInstructionsInput.value = currentInstructions;
        resetTTSControlsToSetDefault();
        provideFeedback(setManagementFeedback, `Set "${activeSetName}" loaded.`, "info");

        const hasEnoughCardsForFlashcards = currentCards.length > 0;
        const hasEnoughCardsForMemory = currentCards.length >= 2;
        disableStudyAndGameTabs(!hasEnoughCardsForFlashcards);
        if (memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;

        updateSetActionButtonsState(true);
    }

    function resetTTSControlsToSetDefault() {
        if (ttsRateInput) ttsRateInput.value = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchInput) ttsPitchInput.value = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;
        if (ttsRateValueDisplay) ttsRateValueDisplay.textContent = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;

        // Prioritize Google Voices if available, otherwise fallback to browser voices
        const synth = window.speechSynthesis; // Define synth here for local scope
        const browserVoices = synth ? synth.getVoices().map(v => v.name) : [];

        if (ttsVoiceSelect) {
            const availableVoices = googleVoices.length > 0 ? googleVoices.map(v => v.name) : browserVoices;
            if (currentTtsConfig.voiceName && availableVoices.includes(currentTtsConfig.voiceName)) {
                ttsVoiceSelect.value = currentTtsConfig.voiceName;
            } else if (ttsVoiceSelect.options.length > 0) {
                ttsVoiceSelect.selectedIndex = 0;
                currentTtsConfig.voiceName = ttsVoiceSelect.value;
            }
        }
    }

    function handleSaveCurrentSet() {
        if (!setManagementFeedback) return;
        if (!activeSetName) {
            provideFeedback(setManagementFeedback, "No active set to save. Please create or load a set first.", "error");
            return;
        }
        if (editingCardId) {
            provideFeedback(cardCreationFeedback, "Please finish editing the current card (Update or cancel by reloading set) before saving the set.", "warning");
            return;
        }

        if (ttsVoiceSelect) currentTtsConfig.voiceName = ttsVoiceSelect.value;
        if (ttsRateInput) currentTtsConfig.rate = parseFloat(ttsRateInput.value);
        if (ttsPitchInput) currentTtsConfig.pitch = parseFloat(ttsPitchInput.value);

        cardSets[activeSetName] = {
            cards: JSON.parse(JSON.stringify(currentCards)),
            instructions: currentInstructions,
            ttsConfig: { ...currentTtsConfig }
        };
        saveCardSetsToLocalStorage();
    }
    function handleDeleteCurrentSet() {
        if (!setManagementFeedback || !cardSetSelect || !setInstructionsInput) return;
        resetCardCreationForm();

        if (!activeSetName) {
            provideFeedback(setManagementFeedback, "No active set to delete.", "error");
            return;
        }
        if (confirm(`Are you sure you want to delete the set "${activeSetName}"? This cannot be undone.`)) {
            const deletedSetName = activeSetName;
            delete cardSets[activeSetName];

            activeSetName = null;
            currentCards = [];
            currentInstructions = "";
            currentTtsConfig = { ...DEFAULT_TTS_CONFIG };

            saveCardSetsToLocalStorage(false);
            updateSetSelectorDropdown();

            const remainingSetNames = Object.keys(cardSets);
            if (remainingSetNames.length > 0) {
                if(cardSetSelect) cardSetSelect.value = remainingSetNames[0];
                loadSet(remainingSetNames[0]);
            } else {
                displayActiveSetName();
                updateCreatorCardListView();
                if(setInstructionsInput) setInstructionsInput.value = "";
                resetTTSControlsToSetDefault();
                disableStudyAndGameTabs(true);
                updateSetActionButtonsState(false);
            }
            provideFeedback(setManagementFeedback, `Set "${deletedSetName}" deleted.`, "info");
        }
    }

    function handleExportSet() {
        if (!activeSetName || !cardSets[activeSetName]) {
            provideFeedback(setManagementFeedback, "No active set loaded to export.", "error");
            return;
        }
        if (editingCardId) {
             provideFeedback(cardCreationFeedback, "Please finish editing the current card before exporting.", "warning");
            return;
        }

        const setData = cardSets[activeSetName];
        const jsonString = JSON.stringify(setData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeSetName.replace(/[^a-z0-9]/gi, '_')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        provideFeedback(setManagementFeedback, `Set "${activeSetName}" exported.`, "success");
    }
    function handleImportSetFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSetData = JSON.parse(e.target.result);

                // Basic validation
                if (!importedSetData || typeof importedSetData.cards === 'undefined' ||
                    typeof importedSetData.instructions === 'undefined' ||
                    typeof importedSetData.ttsConfig === 'undefined') {
                    throw new Error("Invalid set file format. Missing required properties.");
                }
                if (!Array.isArray(importedSetData.cards)) throw new Error("Invalid set file: 'cards' should be an array.");

                let importSetName = file.name.replace(/\.json$/i, ''); // Use filename as set name
                importSetName = importSetName.replace(/[^a-z0-9 _-]/gi, ''); // Sanitize

                if (cardSets[importSetName]) {
                    if (!confirm(`A set named "${importSetName}" already exists. Overwrite it?`)) {
                        provideFeedback(setManagementFeedback, "Import cancelled.", "info");
                        if(importSetFile) importSetFile.value = ""; // Reset file input
                        return;
                    }
                }

                cardSets[importSetName] = {
                    cards: importedSetData.cards.map(card => ({ ...card, id: card.id || generateUniqueId() })), // Ensure IDs for older sets
                    instructions: importedSetData.instructions || "",
                    ttsConfig: { ...DEFAULT_TTS_CONFIG, ...(importedSetData.ttsConfig || {}) }
                };

                saveCardSetsToLocalStorage(false);
                updateSetSelectorDropdown();
                if(cardSetSelect) cardSetSelect.value = importSetName;
                loadSet(importSetName);
                provideFeedback(setManagementFeedback, `Set "${importSetName}" imported successfully.`, "success");

            } catch (error) {
                console.error("Error importing set:", error);
                provideFeedback(setManagementFeedback, `Error importing set: ${error.message}`, "error");
            } finally {
                if(importSetFile) importSetFile.value = "";
            }
        };
        reader.readAsText(file);
    }


    function saveCardSetsToLocalStorage(showFeedback = true) {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cardSets));
            if (activeSetName && cardSets[activeSetName] && setManagementFeedback && showFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
        } catch (e) {
            console.error("Error saving to Local Storage:", e);
            let errorMessage = "Could not save sets. Local Storage might be full or disabled.";
            if (e.name === 'QuotaExceededError') {
                const currentDataSize = new TextEncoder().encode(JSON.stringify(cardSets)).length / (1024 * 1024);
                errorMessage = `Error: Browser storage limit reached (~${CONFIG.LOCAL_STORAGE_APPROX_LIMIT_MB}MB per site). Your set (${currentDataSize.toFixed(2)}MB) is too large. Try reducing image/audio file sizes, having fewer cards, or splitting your set into smaller ones.`;
            } else {
                errorMessage = `Error saving set: ${e.message || 'Unknown error'}.`;
            }
            if (setManagementFeedback) provideFeedback(setManagementFeedback, errorMessage, "error");
        }
    }

    function loadCardSetsFromLocalStorage() {
        const storedSets = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedSets) {
            try {
                const parsedSets = JSON.parse(storedSets);
                Object.keys(parsedSets).forEach(setName => {
                    parsedSets[setName].ttsConfig = { ...DEFAULT_TTS_CONFIG, ...(parsedSets[setName].ttsConfig || {}) };
                    if (!parsedSets[setName].cards) parsedSets[setName].cards = [];
                    if (typeof parsedSets[setName].instructions === 'undefined') parsedSets[setName].instructions = "";
                    parsedSets[setName].cards.forEach(card => {
                        if (!card.id) card.id = generateUniqueId();
                    });
                });
                cardSets = parsedSets;
            } catch (e) {
                console.error("Error parsing sets from Local Storage:", e);
                cardSets = {};
                if (setManagementFeedback) provideFeedback(setManagementFeedback, "Could not load previously saved sets due to data error. Data might be corrupted.", "error");
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }

    function updateSetSelectorDropdown() {
        if(!cardSetSelect) return;
        const currentSelectedValue = cardSetSelect.value;
        cardSetSelect.innerHTML = '<option value="">-- Select a Set --</option>';
        Object.keys(cardSets).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).forEach(setName => {
            const option = document.createElement('option');
            option.value = setName;
            option.textContent = setName;
            cardSetSelect.appendChild(option);
        });

        if (cardSets[currentSelectedValue]) {
            cardSetSelect.value = currentSelectedValue;
        } else if (activeSetName && cardSets[activeSetName]) {
            cardSetSelect.value = activeSetName;
        } else if (Object.keys(cardSets).length > 0) {
            cardSetSelect.value = Object.keys(cardSets)[0];
        } else {
            cardSetSelect.value = "";
        }
    }

    function displayActiveSetName() {
        const nameToShow = activeSetName || "No Set Loaded";
        if (currentSetNameDisplay) currentSetNameDisplay.textContent = nameToShow;
        activeSetDisplayElements.forEach(el => el.textContent = activeSetName ? `: ${nameToShow}` : "");
        if (exportSetButton) exportSetButton.disabled = !activeSetName;
    }

    function provideFeedback(element, message, type = 'info') {
        if (!element) return;
        element.textContent = message;
        element.className = `feedback-message ${type}`;
        if (!message) element.style.display = 'none';
        else element.style.display = 'block';
    }

    function displayInstructions(tabType) {
        const displayElement = tabType === 'flashcard' ? flashcardInstructionsDisplay : memoryGameInstructionsDisplay;
        if (displayElement) {
            const instructions = activeSetName && cardSets[activeSetName] ? cardSets[activeSetName].instructions : "";
            if (instructions) {
                displayElement.textContent = instructions;
                displayElement.style.display = 'block';
            } else {
                displayElement.textContent = '';
                displayElement.style.display = 'none';
            }
        }
    }
    function handleImportSetFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSetData = JSON.parse(e.target.result);

                // Basic validation
                if (!importedSetData || typeof importedSetData.cards === 'undefined' ||
                    typeof importedSetData.instructions === 'undefined' ||
                    typeof importedSetData.ttsConfig === 'undefined') {
                    throw new Error("Invalid set file format. Missing required properties.");
                }
                if (!Array.isArray(importedSetData.cards)) throw new Error("Invalid set file: 'cards' should be an array.");

                let importSetName = file.name.replace(/\.json$/i, ''); // Use filename as set name
                importSetName = importSetName.replace(/[^a-z0-9 _-]/gi, ''); // Sanitize

                if (cardSets[importSetName]) {
                    if (!confirm(`A set named "${importSetName}" already exists. Overwrite it?`)) {
                        provideFeedback(setManagementFeedback, "Import cancelled.", "info");
                        if(importSetFile) importSetFile.value = ""; // Reset file input
                        return;
                    }
                }

                cardSets[importSetName] = {
                    cards: importedSetData.cards.map(card => ({ ...card, id: card.id || generateUniqueId() })), // Ensure IDs for older sets
                    instructions: importedSetData.instructions || "",
                    ttsConfig: { ...DEFAULT_TTS_CONFIG, ...(importedSetData.ttsConfig || {}) }
                };

                saveCardSetsToLocalStorage(false);
                updateSetSelectorDropdown();
                if(cardSetSelect) cardSetSelect.value = importSetName;
                loadSet(importSetName);
                provideFeedback(setManagementFeedback, `Set "${importSetName}" imported successfully.`, "success");

            } catch (error) {
                console.error("Error importing set:", error);
                provideFeedback(setManagementFeedback, `Error importing set: ${error.message}`, "error");
            } finally {
                if(importSetFile) importSetFile.value = "";
            }
        };
        reader.readAsText(file);
    }


    function saveCardSetsToLocalStorage(showFeedback = true) {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cardSets));
            if (activeSetName && cardSets[activeSetName] && setManagementFeedback && showFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
        } catch (e) {
            console.error("Error saving to Local Storage:", e);
            let errorMessage = "Could not save sets. Local Storage might be full or disabled.";
            if (e.name === 'QuotaExceededError') {
                const currentDataSize = new TextEncoder().encode(JSON.stringify(cardSets)).length / (1024 * 1024);
                errorMessage = `Error: Browser storage limit reached (~${CONFIG.LOCAL_STORAGE_APPROX_LIMIT_MB}MB per site). Your set (${currentDataSize.toFixed(2)}MB) is too large. Try reducing image/audio file sizes, having fewer cards, or splitting your set into smaller ones.`;
            } else {
                errorMessage = `Error saving set: ${e.message || 'Unknown error'}.`;
            }
            if (setManagementFeedback) provideFeedback(setManagementFeedback, errorMessage, "error");
        }
    }

    function loadCardSetsFromLocalStorage() {
        const storedSets = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedSets) {
            try {
                const parsedSets = JSON.parse(storedSets);
                Object.keys(parsedSets).forEach(setName => {
                    parsedSets[setName].ttsConfig = { ...DEFAULT_TTS_CONFIG, ...(parsedSets[setName].ttsConfig || {}) };
                    if (!parsedSets[setName].cards) parsedSets[setName].cards = [];
                    if (typeof parsedSets[setName].instructions === 'undefined') parsedSets[setName].instructions = "";
                    parsedSets[setName].cards.forEach(card => {
                        if (!card.id) card.id = generateUniqueId();
                    });
                });
                cardSets = parsedSets;
            } catch (e) {
                console.error("Error parsing sets from Local Storage:", e);
                cardSets = {};
                if (setManagementFeedback) provideFeedback(setManagementFeedback, "Could not load previously saved sets due to data error. Data might be corrupted.", "error");
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }

    function updateSetSelectorDropdown() {
        if(!cardSetSelect) return;
        const currentSelectedValue = cardSetSelect.value;
        cardSetSelect.innerHTML = '<option value="">-- Select a Set --</option>';
        Object.keys(cardSets).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).forEach(setName => {
            const option = document.createElement('option');
            option.value = setName;
            option.textContent = setName;
            cardSetSelect.appendChild(option);
        });

        if (cardSets[currentSelectedValue]) {
            cardSetSelect.value = currentSelectedValue;
        } else if (activeSetName && cardSets[activeSetName]) {
            cardSetSelect.value = activeSetName;
        } else if (Object.keys(cardSets).length > 0) {
            cardSetSelect.value = Object.keys(cardSets)[0];
        } else {
            cardSetSelect.value = "";
        }
    }

    function displayActiveSetName() {
        const nameToShow = activeSetName || "No Set Loaded";
        if (currentSetNameDisplay) currentSetNameDisplay.textContent = nameToShow;
        activeSetDisplayElements.forEach(el => el.textContent = activeSetName ? `: ${nameToShow}` : "");
        if (exportSetButton) exportSetButton.disabled = !activeSetName;
    }

    function provideFeedback(element, message, type = 'info') {
        if (!element) return;
        element.textContent = message;
        element.className = `feedback-message ${type}`;
        if (!message) element.style.display = 'none';
        else element.style.display = 'block';
    }

    function displayInstructions(tabType) {
        const displayElement = tabType === 'flashcard' ? flashcardInstructionsDisplay : memoryGameInstructionsDisplay;
        if (displayElement) {
            const instructions = activeSetName && cardSets[activeSetName] ? cardSets[activeSetName].instructions : "";
            if (instructions) {
                displayElement.textContent = instructions;
                displayElement.style.display = 'block';
            } else {
                displayElement.textContent = '';
                displayElement.style.display = 'none';
            }
        }
    }
    function handleImportSetFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSetData = JSON.parse(e.target.result);

                // Basic validation
                if (!importedSetData || typeof importedSetData.cards === 'undefined' ||
                    typeof importedSetData.instructions === 'undefined' ||
                    typeof importedSetData.ttsConfig === 'undefined') {
                    throw new Error("Invalid set file format. Missing required properties.");
                }
                if (!Array.isArray(importedSetData.cards)) throw new Error("Invalid set file: 'cards' should be an array.");

                let importSetName = file.name.replace(/\.json$/i, ''); // Use filename as set name
                importSetName = importSetName.replace(/[^a-z0-9 _-]/gi, ''); // Sanitize

                if (cardSets[importSetName]) {
                    if (!confirm(`A set named "${importSetName}" already exists. Overwrite it?`)) {
                        provideFeedback(setManagementFeedback, "Import cancelled.", "info");
                        if(importSetFile) importSetFile.value = ""; // Reset file input
                        return;
                    }
                }

                cardSets[importSetName] = {
                    cards: importedSetData.cards.map(card => ({ ...card, id: card.id || generateUniqueId() })), // Ensure IDs for older sets
                    instructions: importedSetData.instructions || "",
                    ttsConfig: { ...DEFAULT_TTS_CONFIG, ...(importedSetData.ttsConfig || {}) }
                };

                saveCardSetsToLocalStorage(false);
                updateSetSelectorDropdown();
                if(cardSetSelect) cardSetSelect.value = importSetName;
                loadSet(importSetName);
                provideFeedback(setManagementFeedback, `Set "${importSetName}" imported successfully.`, "success");

            } catch (error) {
                console.error("Error importing set:", error);
                provideFeedback(setManagementFeedback, `Error importing set: ${error.message}`, "error");
            } finally {
                if(importSetFile) importSetFile.value = "";
            }
        };
        reader.readAsText(file);
    }


    function saveCardSetsToLocalStorage(showFeedback = true) {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cardSets));
            if (activeSetName && cardSets[activeSetName] && setManagementFeedback && showFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
        } catch (e) {
            console.error("Error saving to Local Storage:", e);
            let errorMessage = "Could not save sets. Local Storage might be full or disabled.";
            if (e.name === 'QuotaExceededError') {
                const currentDataSize = new TextEncoder().encode(JSON.stringify(cardSets)).length / (1024 * 1024);
                errorMessage = `Error: Browser storage limit reached (~${CONFIG.LOCAL_STORAGE_APPROX_LIMIT_MB}MB per site). Your set (${currentDataSize.toFixed(2)}MB) is too large. Try reducing image/audio file sizes, having fewer cards, or splitting your set into smaller ones.`;
            } else {
                errorMessage = `Error saving set: ${e.message || 'Unknown error'}.`;
            }
            if (setManagementFeedback) provideFeedback(setManagementFeedback, errorMessage, "error");
        }
    }

    function loadCardSetsFromLocalStorage() {
        const storedSets = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedSets) {
            try {
                const parsedSets = JSON.parse(storedSets);
                Object.keys(parsedSets).forEach(setName => {
                    parsedSets[setName].ttsConfig = { ...DEFAULT_TTS_CONFIG, ...(parsedSets[setName].ttsConfig || {}) };
                    if (!parsedSets[setName].cards) parsedSets[setName].cards = [];
                    if (typeof parsedSets[setName].instructions === 'undefined') parsedSets[setName].instructions = "";
                    parsedSets[setName].cards.forEach(card => {
                        if (!card.id) card.id = generateUniqueId();
                    });
                });
                cardSets = parsedSets;
            } catch (e) {
                console.error("Error parsing sets from Local Storage:", e);
                cardSets = {};
                if (setManagementFeedback) provideFeedback(setManagementFeedback, "Could not load previously saved sets due to data error. Data might be corrupted.", "error");
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }

    function updateSetSelectorDropdown() {
        if(!cardSetSelect) return;
        const currentSelectedValue = cardSetSelect.value;
        cardSetSelect.innerHTML = '<option value="">-- Select a Set --</option>';
        Object.keys(cardSets).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).forEach(setName => {
            const option = document.createElement('option');
            option.value = setName;
            option.textContent = setName;
            cardSetSelect.appendChild(option);
        });

        if (cardSets[currentSelectedValue]) {
            cardSetSelect.value = currentSelectedValue;
        } else if (activeSetName && cardSets[activeSetName]) {
            cardSetSelect.value = activeSetName;
        } else if (Object.keys(cardSets).length > 0) {
            cardSetSelect.value = Object.keys(cardSets)[0];
        } else {
            cardSetSelect.value = "";
        }
    }

    function displayActiveSetName() {
        const nameToShow = activeSetName || "No Set Loaded";
        if (currentSetNameDisplay) currentSetNameDisplay.textContent = nameToShow;
        activeSetDisplayElements.forEach(el => el.textContent = activeSetName ? `: ${nameToShow}` : "");
        if (exportSetButton) exportSetButton.disabled = !activeSetName;
    }

    function provideFeedback(element, message, type = 'info') {
        if (!element) return;
        element.textContent = message;
        element.className = `feedback-message ${type}`;
        if (!message) element.style.display = 'none';
        else element.style.display = 'block';
    }

    function displayInstructions(tabType) {
        const displayElement = tabType === 'flashcard' ? flashcardInstructionsDisplay : memoryGameInstructionsDisplay;
        if (displayElement) {
            const instructions = activeSetName && cardSets[activeSetName] ? cardSets[activeSetName].instructions : "";
            if (instructions) {
                displayElement.textContent = instructions;
                displayElement.style.display = 'block';
            } else {
                displayElement.textContent = '';
                displayElement.style.display = 'none';
            }
        }
    }
    function handleImportSetFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSetData = JSON.parse(e.target.result);

                // Basic validation
                if (!importedSetData || typeof importedSetData.cards === 'undefined' ||
                    typeof importedSetData.instructions === 'undefined' ||
                    typeof importedSetData.ttsConfig === 'undefined') {
                    throw new Error("Invalid set file format. Missing required properties.");
                }
                if (!Array.isArray(importedSetData.cards)) throw new Error("Invalid set file: 'cards' should be an array.");

                let importSetName = file.name.replace(/\.json$/i, ''); // Use filename as set name
                importSetName = importSetName.replace(/[^a-z0-9 _-]/gi, ''); // Sanitize

                if (cardSets[importSetName]) {
                    if (!confirm(`A set named "${importSetName}" already exists. Overwrite it?`)) {
                        provideFeedback(setManagementFeedback, "Import cancelled.", "info");
                        if(importSetFile) importSetFile.value = ""; // Reset file input
                        return;
                    }
                }

                cardSets[importSetName] = {
                    cards: importedSetData.cards.map(card => ({ ...card, id: card.id || generateUniqueId() })), // Ensure IDs for older sets
                    instructions: importedSetData.instructions || "",
                    ttsConfig: { ...DEFAULT_TTS_CONFIG, ...(importedSetData.ttsConfig || {}) }
                };

                saveCardSetsToLocalStorage(false);
                updateSetSelectorDropdown();
                if(cardSetSelect) cardSetSelect.value = importSetName;
                loadSet(importSetName);
                provideFeedback(setManagementFeedback, `Set "${importSetName}" imported successfully.`, "success");

            } catch (error) {
                console.error("Error importing set:", error);
                provideFeedback(setManagementFeedback, `Error importing set: ${error.message}`, "error");
            } finally {
                if(importSetFile) importSetFile.value = "";
            }
        };
        reader.readAsText(file);
    }


    function saveCardSetsToLocalStorage(showFeedback = true) {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cardSets));
            if (activeSetName && cardSets[activeSetName] && setManagementFeedback && showFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
        } catch (e) {
            console.error("Error saving to Local Storage:", e);
            let errorMessage = "Could not save sets. Local Storage might be full or disabled.";
            if (e.name === 'QuotaExceededError') {
                const currentDataSize = new TextEncoder().encode(JSON.stringify(cardSets)).length / (1024 * 1024);
                errorMessage = `Error: Browser storage limit reached (~${CONFIG.LOCAL_STORAGE_APPROX_LIMIT_MB}MB per site). Your set (${currentDataSize.toFixed(2)}MB) is too large. Try reducing image/audio file sizes, having fewer cards, or splitting your set into smaller ones.`;
            } else {
                errorMessage = `Error saving set: ${e.message || 'Unknown error'}.`;
            }
            if (setManagementFeedback) provideFeedback(setManagementFeedback, errorMessage, "error");
        }
    }

    function loadCardSetsFromLocalStorage() {
        const storedSets = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedSets) {
            try {
                const parsedSets = JSON.parse(storedSets);
                Object.keys(parsedSets).forEach(setName => {
                    parsedSets[setName].ttsConfig = { ...DEFAULT_TTS_CONFIG, ...(parsedSets[setName].ttsConfig || {}) };
                    if (!parsedSets[setName].cards) parsedSets[setName].cards = [];
                    if (typeof parsedSets[setName].instructions === 'undefined') parsedSets[setName].instructions = "";
                    parsedSets[setName].cards.forEach(card => {
                        if (!card.id) card.id = generateUniqueId();
                    });
                });
                cardSets = parsedSets;
            } catch (e) {
                console.error("Error parsing sets from Local Storage:", e);
                cardSets = {};
                if (setManagementFeedback) provideFeedback(setManagementFeedback, "Could not load previously saved sets due to data error. Data might be corrupted.", "error");
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }

    function updateSetSelectorDropdown() {
        if(!cardSetSelect) return;
        const currentSelectedValue = cardSetSelect.value;
        cardSetSelect.innerHTML = '<option value="">-- Select a Set --</option>';
        Object.keys(cardSets).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).forEach(setName => {
            const option = document.createElement('option');
            option.value = setName;
            option.textContent = setName;
            cardSetSelect.appendChild(option);
        });

        if (cardSets[currentSelectedValue]) {
            cardSetSelect.value = currentSelectedValue;
        } else if (activeSetName && cardSets[activeSetName]) {
            cardSetSelect.value = activeSetName;
        } else if (Object.keys(cardSets).length > 0) {
            cardSetSelect.value = Object.keys(cardSets)[0];
        } else {
            cardSetSelect.value = "";
        }
    }

    function displayActiveSetName() {
        const nameToShow = activeSetName || "No Set Loaded";
        if (currentSetNameDisplay) currentSetNameDisplay.textContent = nameToShow;
        activeSetDisplayElements.forEach(el => el.textContent = activeSetName ? `: ${nameToShow}` : "");
        if (exportSetButton) exportSetButton.disabled = !activeSetName;
    }

    function provideFeedback(element, message, type = 'info') {
        if (!element) return;
        element.textContent = message;
        element.className = `feedback-message ${type}`;
        if (!message) element.style.display = 'none';
        else element.style.display = 'block';
    }

    function displayInstructions(tabType) {
        const displayElement = tabType === 'flashcard' ? flashcardInstructionsDisplay : memoryGameInstructionsDisplay;
        if (displayElement) {
            const instructions = activeSetName && cardSets[activeSetName] ? cardSets[activeSetName].instructions : "";
            if (instructions) {
                displayElement.textContent = instructions;
                displayElement.style.display = 'block';
            } else {
                displayElement.textContent = '';
                displayElement.style.display = 'none';
            }
        }
    }
    function handleImportSetFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSetData = JSON.parse(e.target.result);

                // Basic validation
                if (!importedSetData || typeof importedSetData.cards === 'undefined' ||
                    typeof importedSetData.instructions === 'undefined' ||
                    typeof importedSetData.ttsConfig === 'undefined') {
                    throw new Error("Invalid set file format. Missing required properties.");
                }
                if (!Array.isArray(importedSetData.cards)) throw new Error("Invalid set file: 'cards' should be an array.");

                let importSetName = file.name.replace(/\.json$/i, ''); // Use filename as set name
                importSetName = importSetName.replace(/[^a-z0-9 _-]/gi, ''); // Sanitize

                if (cardSets[importSetName]) {
                    if (!confirm(`A set named "${importSetName}" already exists. Overwrite it?`)) {
                        provideFeedback(setManagementFeedback, "Import cancelled.", "info");
                        if(importSetFile) importSetFile.value = ""; // Reset file input
                        return;
                    }
                }

                cardSets[importSetName] = {
                    cards: importedSetData.cards.map(card => ({ ...card, id: card.id || generateUniqueId() })), // Ensure IDs for older sets
                    instructions: importedSetData.instructions || "",
                    ttsConfig: { ...DEFAULT_TTS_CONFIG, ...(importedSetData.ttsConfig || {}) }
                };

                saveCardSetsToLocalStorage(false);
                updateSetSelectorDropdown();
                if(cardSetSelect) cardSetSelect.value = importSetName;
                loadSet(importSetName);
                provideFeedback(setManagementFeedback, `Set "${importSetName}" imported successfully.`, "success");

            } catch (error) {
                console.error("Error importing set:", error);
                provideFeedback(setManagementFeedback, `Error importing set: ${error.message}`, "error");
            } finally {
                if(importSetFile) importSetFile.value = "";
            }
        };
        reader.readAsText(file);
    }


    function saveCardSetsToLocalStorage(showFeedback = true) {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cardSets));
            if (activeSetName && cardSets[activeSetName] && setManagementFeedback && showFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
        } catch (e) {
            console.error("Error saving to Local Storage:", e);
            let errorMessage = "Could not save sets. Local Storage might be full or disabled.";
            if (e.name === 'QuotaExceededError') {
                const currentDataSize = new TextEncoder().encode(JSON.stringify(cardSets)).length / (1024 * 1024);
                errorMessage = `Error: Browser storage limit reached (~${CONFIG.LOCAL_STORAGE_APPROX_LIMIT_MB}MB per site). Your set (${currentDataSize.toFixed(2)}MB) is too large. Try reducing image/audio file sizes, having fewer cards, or splitting your set into smaller ones.`;
            } else {
                errorMessage = `Error saving set: ${e.message || 'Unknown error'}.`;
            }
            if (setManagementFeedback) provideFeedback(setManagementFeedback, errorMessage, "error");
        }
    }

    function loadCardSetsFromLocalStorage() {
        const storedSets = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedSets) {
            try {
                const parsedSets = JSON.parse(storedSets);
                Object.keys(parsedSets).forEach(setName => {
                    parsedSets[setName].ttsConfig = { ...DEFAULT_TTS_CONFIG, ...(parsedSets[setName].ttsConfig || {}) };
                    if (!parsedSets[setName].cards) parsedSets[setName].cards = [];
                    if (typeof parsedSets[setName].instructions === 'undefined') parsedSets[setName].instructions = "";
                    parsedSets[setName].cards.forEach(card => {
                        if (!card.id) card.id = generateUniqueId();
                    });
                });
                cardSets = parsedSets;
            } catch (e) {
                console.error("Error parsing sets from Local Storage:", e);
                cardSets = {};
                if (setManagementFeedback) provideFeedback(setManagementFeedback, "Could not load previously saved sets due to data error. Data might be corrupted.", "error");
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }

    function updateSetSelectorDropdown() {
        if(!cardSetSelect) return;
        const currentSelectedValue = cardSetSelect.value;
        cardSetSelect.innerHTML = '<option value="">-- Select a Set --</option>';
        Object.keys(cardSets).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).forEach(setName => {
            const option = document.createElement('option');
            option.value = setName;
            option.textContent = setName;
            cardSetSelect.appendChild(option);
        });

        if (cardSets[currentSelectedValue]) {
            cardSetSelect.value = currentSelectedValue;
        } else if (activeSetName && cardSets[activeSetName]) {
            cardSetSelect.value = activeSetName;
        } else if (Object.keys(cardSets).length > 0) {
            cardSetSelect.value = Object.keys(cardSets)[0];
        } else {
            cardSetSelect.value = "";
        }
    }

    function displayActiveSetName() {
        const nameToShow = activeSetName || "No Set Loaded";
        if (currentSetNameDisplay) currentSetNameDisplay.textContent = nameToShow;
        activeSetDisplayElements.forEach(el => el.textContent = activeSetName ? `: ${nameToShow}` : "");
        if (exportSetButton) exportSetButton.disabled = !activeSetName;
    }

    function provideFeedback(element, message, type = 'info') {
        if (!element) return;
        element.textContent = message;
        element.className = `feedback-message ${type}`;
        if (!message) element.style.display = 'none';
        else element.style.display = 'block';
    }

    function displayInstructions(tabType) {
        const displayElement = tabType === 'flashcard' ? flashcardInstructionsDisplay : memoryGameInstructionsDisplay;
        if (displayElement) {
            const instructions = activeSetName && cardSets[activeSetName] ? cardSets[activeSetName].instructions : "";
            if (instructions) {
                displayElement.textContent = instructions;
                displayElement.style.display = 'block';
            } else {
                displayElement.textContent = '';
                displayElement.style.display = 'none';
            }
        }
    }
    async function resizeImage(file, maxWidth, maxHeight, quality = 0.8) {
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
                    ctx.fillStyle = "#FFFFFF"; // Solid background for JPEG output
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

    async function handleAddOrUpdateCard() {
        if (!activeSetName) {
            if (cardCreationFeedback) provideFeedback(cardCreationFeedback, "Please create or load a set before adding cards.", "error");
            return;
        }
        if (!wordInput || !imageInput || !audioInput || !audioSourceTTSRadio || !addOrUpdateCardButton ||
            !ttsVoiceSelect || !ttsRateInput || !ttsPitchInput || !cardCreationFeedback) {
            console.error("One or more critical elements for adding/editing a card are missing.");
            return;
        }

        const word = wordInput.value.trim();
        const imageFile = imageInput.files[0];
        const audioFile = audioInput.files[0];
        const useTTS = audioSourceTTSRadio.checked;

        if (!word) {
            provideFeedback(cardCreationFeedback, "Word/Identifier is required.", "error");
            return;
        }

        if(addOrUpdateCardButton) {
            addOrUpdateCardButton.disabled = true;
            addOrUpdateCardButton.textContent = editingCardId ? "Updating..." : "Processing...";
        }


        let cardData;
        let existingCard = null;

        if (editingCardId) {
            existingCard = currentCards.find(card => card.id === editingCardId);
            if (!existingCard) {
                provideFeedback(cardCreationFeedback, "Error: Card to edit not found.", "error");
                resetCardCreationForm();
                return;
            }
            cardData = { ...existingCard }; // Start with existing data
        } else {
            cardData = { id: generateUniqueId() };
        }

        cardData.word = word;
        cardData.audioType = useTTS ? 'tts' : (audioFile ? 'file' : 'none');
        cardData.ttsText = useTTS ? word : null;

        // Determine voice name for TTS
        let ttsVoiceToUse = DEFAULT_TTS_CONFIG.voiceName; // Fallback
        if (ttsVoiceSelect && ttsVoiceSelect.value) {
            ttsVoiceToUse = ttsVoiceSelect.value;
        } else if (currentTtsConfig && currentTtsConfig.voiceName) {
            ttsVoiceToUse = currentTtsConfig.voiceName;
        } else if (googleVoices.length > 0 && googleVoices[0].name) { // Fallback to first Google voice if available
            ttsVoiceToUse = googleVoices[0].name;
        }
        // else if (voices.length > 0 && voices[0].name) { // Fallback to first browser voice if Google not available
        //    ttsVoiceToUse = voices[0].name;
        // }


        cardData.ttsParams = useTTS ? {
            voiceName: ttsVoiceToUse,
            rate: parseFloat(ttsRateInput.value),
            pitch: parseFloat(ttsPitchInput.value)
        } : null;

        // Image handling
        if (imageFile) {
            if (imageFile.size > CONFIG.MAX_IMAGE_FILE_SIZE_FOR_WARNING_BYTES) {
                provideFeedback(cardCreationFeedback, `Processing large image (${(imageFile.size / (1024 * 1024)).toFixed(2)} MB)... Resizing and compressing.`, "warning");
            } else {
                provideFeedback(cardCreationFeedback, "Processing image...", "info");
            }
            try {
                cardData.imageDataUrl = await resizeImage(
                    imageFile,
                    CONFIG.MAX_IMAGE_WIDTH,
                    CONFIG.MAX_IMAGE_HEIGHT,
                    CONFIG.IMAGE_COMPRESSION_QUALITY
                );
            } catch (e) {
                provideFeedback(cardCreationFeedback, `Error processing image: ${e.message || 'Unknown error'}`, "error");
                if(addOrUpdateCardButton) {
                    addOrUpdateCardButton.disabled = false;
                    addOrUpdateCardButton.textContent = editingCardId ? "Update Card" : "Add Card to Set";
                }
                return;
            }
        } else if (!editingCardId) {
            cardData.imageDataUrl = null;
        }


        // Audio handling
        if (cardData.audioType === 'file') {
            if (audioFile) {
                if (audioFile.size > CONFIG.MAX_AUDIO_FILE_SIZE_FOR_WARNING_BYTES) {
                    provideFeedback(cardCreationFeedback, `Warning: Audio file is large (${(audioFile.size / (1024 * 1024)).toFixed(2)} MB). Large files consume significant storage and may prevent saving the set.`, "warning");
                }
                try {
                    cardData.audioDataUrl = await readFileAsDataURL(audioFile);
                } catch (e) {
                    provideFeedback(cardCreationFeedback, `Error reading audio file: ${e.message || 'Unknown error'}`, "error");
                    if(addOrUpdateCardButton) {
                        addOrUpdateCardButton.disabled = false;
                        addOrUpdateCardButton.textContent = editingCardId ? "Update Card" : "Add Card to Set";
                    }
                    return;
                }
            } else if (!editingCardId) {
                 cardData.audioDataUrl = null;
                 cardData.audioType = 'none';
            }
        } else if (cardData.audioType === 'tts') {
            cardData.audioDataUrl = null;
        } else {
            cardData.audioDataUrl = null;
            cardData.ttsText = null;
            cardData.ttsParams = null;
        }


        if (editingCardId) {
            const index = currentCards.findIndex(card => card.id === editingCardId);
            if (index > -1) {
                currentCards[index] = cardData;
                provideFeedback(cardCreationFeedback, `Card "${cardData.word}" updated. Remember to save the set.`, "success");
            }
        } else {
            currentCards.push(cardData);
            provideFeedback(cardCreationFeedback, `Card "${cardData.word}" added. Remember to save the set.`, "success");
        }

        updateCreatorCardListView();
        resetCardCreationForm();

        const hasEnoughCardsForFlashcards = currentCards.length > 0;
        const hasEnoughCardsForMemory = currentCards.length >= 2;
        disableStudyAndGameTabs(!hasEnoughCardsForFlashcards);
        if (memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;
    }
    function resetCardCreationForm() {
        editingCardId = null;
        if (editingCardIdInput) editingCardIdInput.value = "";
        if (wordInput) wordInput.value = "";
        if (imageInput) imageInput.value = "";
        if (currentImagePreview) {
            currentImagePreview.style.display = 'none';
            currentImagePreview.src = ""; // Clear src to avoid broken image icon
            currentImagePreview.alt = ""; // Clear alt text
        }
        if (currentImageFilename) currentImageFilename.textContent = "";
        if (clearImageButton) clearImageButton.style.display = 'none';

        if (audioInput) audioInput.value = "";
        if (currentAudioFilename) currentAudioFilename.textContent = "";
        if (clearAudioButton) clearAudioButton.style.display = 'none';

        if (audioSourceFileRadio) audioSourceFileRadio.checked = true;
        updateAudioOptionVisibility(); // Ensure correct audio group is shown
        resetTTSControlsToSetDefault(); // Reset TTS controls to the set's default settings

        if(addOrUpdateCardButton) {
            addOrUpdateCardButton.textContent = "Add Card to Set";
            addOrUpdateCardButton.disabled = false;
        }
        if(cardCreationFeedback) provideFeedback(cardCreationFeedback, "", "info"); // Clear feedback
    }

    // New helper functions for clear buttons
    function handleClearImage() {
        if (imageInput) imageInput.value = ""; // Clear the file input selection

        if (currentImagePreview) {
            currentImagePreview.style.display = 'none';
            currentImagePreview.src = "";
            currentImagePreview.alt = "";
        }
        if (currentImageFilename) currentImageFilename.textContent = "Image selection cleared.";
        if (clearImageButton) clearImageButton.style.display = 'none';

        if (editingCardId) {
            const cardToEdit = currentCards.find(c => c.id === editingCardId);
            if (cardToEdit) {
                cardToEdit.imageDataUrl = null; // Mark for removal on update
            }
            provideFeedback(cardCreationFeedback, "Image cleared from card. Click 'Update Card' to save this change.", "info");
        } else {
            provideFeedback(cardCreationFeedback, "Image selection cleared.", "info");
        }
    }

    function handleClearAudio() {
        if (audioInput) audioInput.value = ""; // Clear the file input selection

        if (currentAudioFilename) currentAudioFilename.textContent = "Audio file selection cleared.";
        if (clearAudioButton) clearAudioButton.style.display = 'none';

        if (editingCardId) {
            const cardToEdit = currentCards.find(c => c.id === editingCardId);
            if (cardToEdit) {
                cardToEdit.audioDataUrl = null;
                cardToEdit.audioType = cardToEdit.ttsText ? 'tts' : 'none'; // Revert to TTS if it was primary, else none
            }
            if (audioSourceFileRadio) audioSourceFileRadio.checked = true; // Default to file input after clearing
            updateAudioOptionVisibility();
            provideFeedback(cardCreationFeedback, "Audio cleared from card. Click 'Update Card' to save this change.", "info");
        } else {
            // For a new card, just clear the selection and UI
            if (audioSourceFileRadio) audioSourceFileRadio.checked = true;
            updateAudioOptionVisibility();
            provideFeedback(cardCreationFeedback, "Audio file selection cleared.", "info");
        }
    }


    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = (errorEvent) => reject(errorEvent.target.error || new Error("FileReader error"));
            reader.readAsDataURL(file);
        });
    }

    function updateCreatorCardListView() {
        if (!createdCardsListDiv) return;
        createdCardsListDiv.innerHTML = "";

        if (currentCards.length === 0) {
            if (noCardsInSetMessage) {
                noCardsInSetMessage.style.display = 'block';
            }
        } else {
            if (noCardsInSetMessage) {
                noCardsInSetMessage.style.display = 'none';
            }
            currentCards.forEach((card, index) => {
                const preview = document.createElement('div');
                preview.className = 'card-preview';

                const img = document.createElement('img');
                img.src = card.imageDataUrl || 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2250%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2250%22%20fill%3D%22%23e9e9e9%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2210px%22%20fill%3D%22%23aaa%22%3ENo%20Img%3C%2Ftext%3E%3C%2Fsvg%3E';
                img.alt = card.imageDataUrl ? `Preview for ${card.word}` : 'No image available';
                img.onerror = function() {
                    this.src='data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8px" fill="%23666"%3EError%3C/text%3E%3C/svg%3E';
                    this.alt='Image load error';
                };
                preview.appendChild(img);

                const cardInfo = document.createElement('div');
                cardInfo.className = 'card-info';

                const wordSpan = document.createElement('span');
                wordSpan.className = 'word';
                wordSpan.textContent = `${index + 1}. ${card.word}`;
                cardInfo.appendChild(wordSpan);

                const audioTypeSpan = document.createElement('span');
                audioTypeSpan.className = 'audio-type';
                audioTypeSpan.textContent = `Audio: ${card.audioType === 'tts' ? 'Text-to-Speech' : (card.audioDataUrl ? 'Uploaded File' : 'None')}`;
                cardInfo.appendChild(audioTypeSpan);

                preview.appendChild(cardInfo);

                if (card.audioType !== 'none') {
                    const audioIndicator = document.createElement('span');
                    audioIndicator.className = 'audio-indicator';
                    audioIndicator.textContent = '🔊';
                    audioIndicator.setAttribute('aria-label', 'Has audio');
                    preview.appendChild(audioIndicator);
                }

                const cardActionsDiv = document.createElement('div');
                cardActionsDiv.className = 'card-actions';

                const editBtn = document.createElement('button');
                editBtn.className = 'edit-card-btn';
                editBtn.dataset.id = card.id;
                editBtn.title = `Edit card: ${card.word}`;
                editBtn.setAttribute('aria-label', `Edit card: ${card.word}`);
                editBtn.innerHTML = '✏️ <span class="visually-hidden">Edit</span>';
                cardActionsDiv.appendChild(editBtn);

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-card-btn';
                deleteBtn.dataset.id = card.id;
                deleteBtn.title = `Delete card: ${card.word}`;
                deleteBtn.setAttribute('aria-label', `Delete card: ${card.word}`);
                deleteBtn.innerHTML = '🗑️ <span class="visually-hidden">Delete</span>';
                cardActionsDiv.appendChild(deleteBtn);

                preview.appendChild(cardActionsDiv);
                createdCardsListDiv.appendChild(preview);
            });
        }
    }
    function handleEditCardFromList(event) {
        const button = event.target.closest('.edit-card-btn');
        if (!button || !activeSetName) return;

        const cardIdToEdit = button.dataset.id;
        const cardToEdit = currentCards.find(c => c.id === cardIdToEdit);

        if (!cardToEdit) {
            provideFeedback(cardCreationFeedback, "Could not find card to edit.", "error");
            return;
        }

        editingCardId = cardIdToEdit;
        if(editingCardIdInput) editingCardIdInput.value = cardIdToEdit;

        if(wordInput) wordInput.value = cardToEdit.word;
        if(imageInput) imageInput.value = ""; // Clear file input
        if(currentImagePreview) {
            currentImagePreview.src = cardToEdit.imageDataUrl || "";
            currentImagePreview.style.display = cardToEdit.imageDataUrl ? 'block' : 'none';
            currentImagePreview.alt = cardToEdit.imageDataUrl ? `Current image for ${cardToEdit.word}` : "";
            if(currentImageFilename) currentImageFilename.textContent = cardToEdit.imageDataUrl ? "(Current image loaded)" : "";
            if (clearImageButton) clearImageButton.style.display = cardToEdit.imageDataUrl ? 'inline-block' : 'none';
        } else {
            if (clearImageButton) clearImageButton.style.display = 'none';
        }

        if(audioInput) audioInput.value = "";
        if(currentAudioFilename) currentAudioFilename.textContent = "";


        if (cardToEdit.audioType === 'file') {
            if(audioSourceFileRadio) audioSourceFileRadio.checked = true;
            if(currentAudioFilename && cardToEdit.audioDataUrl) currentAudioFilename.textContent = "(Current audio file loaded)";
            if (clearAudioButton) clearAudioButton.style.display = cardToEdit.audioDataUrl ? 'inline-block' : 'none';
        } else if (cardToEdit.audioType === 'tts') {
            if(audioSourceTTSRadio) audioSourceTTSRadio.checked = true;
            if (clearAudioButton) clearAudioButton.style.display = audioInput.files.length > 0 ? 'inline-block' : 'none';
        } else { // 'none'
            if(audioSourceFileRadio) audioSourceFileRadio.checked = true;
            if (clearAudioButton) clearAudioButton.style.display = audioInput.files.length > 0 ? 'inline-block' : 'none';
        }
        updateAudioOptionVisibility();

        if (cardToEdit.ttsParams) {
            if(ttsVoiceSelect && cardToEdit.ttsParams.voiceName) ttsVoiceSelect.value = cardToEdit.ttsParams.voiceName;
            else if (ttsVoiceSelect && ttsVoiceSelect.options.length > 0) ttsVoiceSelect.selectedIndex = 0;

            if(ttsRateInput) ttsRateInput.value = cardToEdit.ttsParams.rate;
            if(ttsRateValueDisplay) ttsRateValueDisplay.textContent = cardToEdit.ttsParams.rate;
            if(ttsPitchInput) ttsPitchInput.value = cardToEdit.ttsParams.pitch;
            if(ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = cardToEdit.ttsParams.pitch;
        } else {
            resetTTSControlsToSetDefault();
        }

        if(addOrUpdateCardButton) addOrUpdateCardButton.textContent = "Update Card";
        provideFeedback(cardCreationFeedback, `Editing card: "${cardToEdit.word}". Change details and click "Update Card".`, "info");
        if(wordInput) wordInput.focus();
    }


    function handleDeleteCardFromList(event) {
        const button = event.target.closest('.delete-card-btn');
        if (!button) return;

        const cardIdToDelete = button.dataset.id;
        const cardIndex = currentCards.findIndex(card => card.id === cardIdToDelete);

        if (cardIndex > -1) {
            const cardWord = currentCards[cardIndex].word;
            if (confirm(`Are you sure you want to delete the card "${cardWord}"?`)) {
                currentCards.splice(cardIndex, 1);
                if (editingCardId === cardIdToDelete) {
                    resetCardCreationForm();
                }
                updateCreatorCardListView();
                if (cardCreationFeedback) provideFeedback(cardCreationFeedback, `Card "${cardWord}" deleted. Remember to save the set.`, "info");

                const hasEnoughCardsForFlashcards = currentCards.length > 0;
                const hasEnoughCardsForMemory = currentCards.length >= 2;
                disableStudyAndGameTabs(!hasEnoughCardsForFlashcards);
                if(memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;
            }
        }
    }

    function generateUniqueId() {
        return Date.now().toString(36) + Math.random().toString(36).substring(2, 15);
    }

    function updateAudioOptionVisibility() {
        if (!audioSourceFileRadio || !fileAudioGroup || !ttsAudioGroup) return;
        if (audioSourceFileRadio.checked) {
            fileAudioGroup.style.display = 'flex';
            ttsAudioGroup.style.display = 'none';
            const cardBeingEdited = editingCardId ? currentCards.find(c => c.id === editingCardId) : null;
            if (clearAudioButton) clearAudioButton.style.display = (audioInput.files.length > 0 || (cardBeingEdited && cardBeingEdited.audioDataUrl && cardBeingEdited.audioType === 'file')) ? 'inline-block' : 'none';
        } else { // TTS checked
            fileAudioGroup.style.display = 'none';
            ttsAudioGroup.style.display = 'flex';
            if (clearAudioButton) clearAudioButton.style.display = 'none';
        }
    }

    // --- Google TTS API Integration Functions ---
    async function populateGoogleVoiceList() {
        if (!GOOGLE_TTS_API_KEY) {
            console.warn("Google API Key not set. Cannot fetch Google voices.");
            if (ttsVoiceSelect) ttsVoiceSelect.innerHTML = '<option value="">Set API Key for Google Voices</option>';
            if (previewTTSButton) previewTTSButton.disabled = true;
            if (audioSourceTTSRadio) audioSourceTTSRadio.disabled = true;
            if (ttsFeedback) provideFeedback(ttsFeedback, 'Google API Key not set. Cannot use Google Voices.', 'warning');
            return;
        }
        if (!ttsVoiceSelect) return;
        if (audioSourceTTSRadio) audioSourceTTSRadio.disabled = false;


        const API_ENDPOINT = `https://texttospeech.googleapis.com/v1/voices?key=${GOOGLE_TTS_API_KEY}`;
        try {
            if (previewTTSButton) previewTTSButton.disabled = true; // Disable while loading
            if (ttsVoiceSelect) ttsVoiceSelect.innerHTML = '<option value="">Loading Google Voices...</option>';

            const response = await fetch(API_ENDPOINT);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `Failed to fetch voices: ${response.status}`);
            }
            const data = await response.json();
            googleVoices = data.voices || [];
            googleVoices.sort((a, b) => { // Sort by language code first, then by name
                const langCompare = (a.languageCodes[0] || "").localeCompare(b.languageCodes[0] || "");
                if (langCompare !== 0) return langCompare;
                return (a.name || "").localeCompare(b.name || "");
            });


            const voiceNameToPreserve = ttsVoiceSelect.value || currentTtsConfig.voiceName;
            ttsVoiceSelect.innerHTML = '';

            if (googleVoices.length === 0) {
                ttsVoiceSelect.innerHTML = '<option value="">No Google voices found</option>';
                if (previewTTSButton) previewTTSButton.disabled = true;
                return;
            }

            googleVoices.forEach(voice => {
                const langCode = voice.languageCodes[0];
                const option = document.createElement('option');
                option.textContent = `${voice.name} (${langCode}, ${voice.ssmlGender})`;
                option.value = voice.name;
                option.setAttribute('data-lang', langCode);
                ttsVoiceSelect.appendChild(option);
            });

            if (voiceNameToPreserve && googleVoices.some(v => v.name === voiceNameToPreserve)) {
                ttsVoiceSelect.value = voiceNameToPreserve;
            } else if (currentTtsConfig.voiceName && googleVoices.some(v => v.name === currentTtsConfig.voiceName)) {
                ttsVoiceSelect.value = currentTtsConfig.voiceName;
            } else if (googleVoices.length > 0) {
                ttsVoiceSelect.selectedIndex = 0;
            }
            currentTtsConfig.voiceName = ttsVoiceSelect.value || null;
            if (previewTTSButton) previewTTSButton.disabled = !ttsVoiceSelect.value;

        } catch (error) {
            console.error("Error fetching Google voices:", error);
            if (ttsFeedback) provideFeedback(ttsFeedback, `Error fetching Google voices: ${error.message}`, "error");
            if (ttsVoiceSelect) ttsVoiceSelect.innerHTML = '<option value="">Error loading voices</option>';
            if (previewTTSButton) previewTTSButton.disabled = true;
        }
    }

    async function speakTextWithGoogleAPI(text, ttsParams, onEndCallback, onErrorCallback) {
        if (!GOOGLE_TTS_API_KEY) {
            if (onErrorCallback) onErrorCallback("Google TTS API Key not set.");
            console.error("Google Cloud TTS API Key is missing.");
            if (ttsFeedback) provideFeedback(ttsFeedback, "Google Cloud TTS API Key is missing. Please configure it.", "error");
            return;
        }

        const API_ENDPOINT = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${GOOGLE_TTS_API_KEY}`;
        const selectedGoogleVoice = googleVoices.find(v => v.name === ttsParams.voiceName);
        const languageCodeToUse = selectedGoogleVoice ? selectedGoogleVoice.languageCodes[0] : (ttsParams.languageCode || 'en-US');

        const requestBody = {
            input: { text: text },
            voice: {
                languageCode: languageCodeToUse,
                name: ttsParams.voiceName,
            },
            audioConfig: {
                audioEncoding: 'MP3',
                speakingRate: ttsParams.rate || 1.0,
                pitch: 0.0 // Default, will be adjusted
            }
        };

        if (ttsParams.pitch !== undefined) {
            // Map 0-2 (UI) to -20.0 to 20.0 (Google API)
            // 0   -> -20
            // 1   -> 0
            // 2   -> 20
            requestBody.audioConfig.pitch = (parseFloat(ttsParams.pitch) - 1.0) * 20.0;
        }

        try {
            isSpeaking = true; // Set flag
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Google TTS API Error:", errorData);
                const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;
                if (onErrorCallback) onErrorCallback(errorMessage);
                isSpeaking = false;
                return;
            }

            const data = await response.json();
            if (data.audioContent) {
                const audioSrc = `data:audio/mp3;base64,${data.audioContent}`;
                const audioElement = new Audio(audioSrc);
                audioElement.onended = () => {
                    isSpeaking = false;
                    if (onEndCallback) onEndCallback();
                };
                audioElement.onerror = (e) => {
                    isSpeaking = false;
                    console.error("Error playing Google TTS audio:", e);
                    if (onErrorCallback) onErrorCallback("Error playing audio.");
                };
                audioElement.play();
            } else {
                isSpeaking = false;
                if (onErrorCallback) onErrorCallback("No audio content received from API.");
            }

        } catch (error) {
            isSpeaking = false;
            console.error("Error calling Google TTS API:", error);
            if (onErrorCallback) onErrorCallback(`Network or other error: ${error.message}`);
        }
    }

    function handlePreviewTTS() { // This version uses Google TTS API
        if (!wordInput || !ttsVoiceSelect || !ttsRateInput || !ttsPitchInput || !ttsFeedback || !previewTTSButton) return;
        if (isSpeaking) {
            provideFeedback(ttsFeedback, "Speech is already in progress.", "info");
            return;
        }

        const originalButtonText = previewTTSButton.textContent;
        previewTTSButton.disabled = true;
        previewTTSButton.textContent = "Speaking...";
        const textToSpeak = wordInput.value.trim() || "This is a voice preview.";

        if (!textToSpeak) {
            provideFeedback(ttsFeedback, "Enter text in 'Word/Identifier' to preview.", "info");
            previewTTSButton.disabled = false;
            previewTTSButton.textContent = originalButtonText;
            return;
        }

        const selectedGoogleVoiceName = ttsVoiceSelect.value;
        const selectedGoogleVoice = googleVoices.find(v => v.name === selectedGoogleVoiceName);

        if (!selectedGoogleVoiceName || !selectedGoogleVoice) {
            provideFeedback(ttsFeedback, "Please select a valid Google voice for preview.", "info");
            previewTTSButton.disabled = false;
            previewTTSButton.textContent = originalButtonText;
            return;
        }

        const params = {
            voiceName: selectedGoogleVoice.name,
            languageCode: selectedGoogleVoice.languageCodes[0],
            rate: parseFloat(ttsRateInput.value),
            pitch: parseFloat(ttsPitchInput.value)
        };

        speakTextWithGoogleAPI(textToSpeak, params,
            () => { // onEndCallback
                provideFeedback(ttsFeedback, "Google TTS Preview finished.", "info");
                previewTTSButton.disabled = false;
                previewTTSButton.textContent = originalButtonText;
            },
            (err) => { // onErrorCallback
                provideFeedback(ttsFeedback, `Google TTS Preview error: ${err}`, "error");
                previewTTSButton.disabled = false;
                previewTTSButton.textContent = originalButtonText;
            }
        );
    }

    function createPlayAudioButton(cardData, audioIdBase, cardFaceType = '') {
        const button = document.createElement('button');
        button.className = 'play-audio-button';
        button.innerHTML = '🔊<span class="visually-hidden">Play audio</span>';
        button.title = `Play audio for ${cardData.word}`;
        button.setAttribute('aria-label', `Play audio for ${cardData.word} (${cardFaceType} of card)`);

        button.addEventListener('click', (event) => {
            event.stopPropagation();
            if (isSpeaking) {
                console.log("Audio is already playing.");
                return; // Prevent multiple concurrent plays
            }

            if (cardData.audioType === 'file' && cardData.audioDataUrl) {
                isSpeaking = true;
                const audioElement = new Audio(cardData.audioDataUrl);
                audioElement.onended = () => isSpeaking = false;
                audioElement.onerror = () => isSpeaking = false;
                audioElement.play().catch(e => {
                    isSpeaking = false;
                    console.error("Error playing uploaded audio:", e);
                });
            } else if (cardData.audioType === 'tts' && cardData.ttsText) {
                const ttsToUse = cardData.ttsParams || currentTtsConfig || DEFAULT_TTS_CONFIG;
                const isGoogleVoice = googleVoices.some(v => v.name === ttsToUse.voiceName);

                if (isGoogleVoice && GOOGLE_TTS_API_KEY) {
                    const googleVoiceDetails = googleVoices.find(v => v.name === ttsToUse.voiceName);
                    const googleParams = {
                        voiceName: googleVoiceDetails.name,
                        languageCode: googleVoiceDetails.languageCodes[0],
                        rate: ttsToUse.rate,
                        pitch: ttsToUse.pitch
                    };
                    speakTextWithGoogleAPI(cardData.ttsText, googleParams,
                        () => console.log(`Google TTS for "${cardData.word}" finished.`),
                        (err) => console.error(`Google TTS error for "${cardData.word}": ${err}`)
                    );
                } else {
                    // Fallback to browser synth if Google voice not found or API key missing
                    // This part would use the original speakText and _performSpeak if they were kept
                    console.warn("Falling back to browser TTS or no TTS for card audio.");
                    // speakText(cardData.ttsText, ttsToUse, ...); // Original browser-based speakText
                    // For now, if Google TTS isn't available for a card marked as TTS, it won't play.
                    // You might want to add a more explicit fallback to browser's synth here.
                    if (window.speechSynthesis) { // Check if browser synth is available
                        const synth = window.speechSynthesis;
                        if (synth.speaking) synth.cancel(); // Cancel any ongoing browser speech

                        isSpeaking = true;
                        const utterThis = new SpeechSynthesisUtterance(cardData.ttsText);
                        const browserVoice = window.speechSynthesis.getVoices().find(v => v.name === ttsToUse.voiceName);
                        if (browserVoice) utterThis.voice = browserVoice;
                        utterThis.rate = ttsToUse.rate || 1;
                        utterThis.pitch = ttsToUse.pitch || 1;
                        utterThis.onend = () => isSpeaking = false;
                        utterThis.onerror = (e) => {
                            isSpeaking = false;
                            console.error("Browser TTS error for card:", e);
                        };
                        synth.speak(utterThis);
                    } else {
                        console.error("No TTS available for card audio.");
                    }
                }
            }
        });
        return button;
    }
    // --- Flashcard Mode ---
    let flashcardDeck = [];

    function renderFlashcardView() {
        if (!flashcardContainer || !flipAllButton || !shuffleDeckButton) return;
        flashcardContainer.innerHTML = "";
        displayInstructions('flashcard');

        if (!activeSetName || currentCards.length === 0) {
            if (flashcardEmptyMessage) flashcardContainer.appendChild(flashcardEmptyMessage);
            if(flipAllButton) flipAllButton.disabled = true;
            if(shuffleDeckButton) shuffleDeckButton.disabled = true;
            return;
        }
        flashcardDeck = shuffleArray([...currentCards]);
        _renderFlashcardDeck();
        if(flipAllButton) flipAllButton.disabled = false;
        if(shuffleDeckButton) shuffleDeckButton.disabled = false;
    }

    function _renderFlashcardDeck() {
        if (!flashcardContainer) return;
        flashcardContainer.innerHTML = "";
        if (flashcardDeck.length === 0 && flashcardEmptyMessage) {
            flashcardContainer.appendChild(flashcardEmptyMessage);
            return;
        }
        flashcardDeck.forEach((cardData, index) => {
            flashcardContainer.appendChild(createFlashcardElement(cardData, `fc-${index}`));
        });
    }

    function createFlashcardElement(cardData, uniqueIdSuffix) {
        const outerContainer = document.createElement('div');
        outerContainer.className = 'flashcard-outer-container';

        const card = document.createElement('div');
        card.className = 'flashcard';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-roledescription', 'flashcard');

        const initialSide = flashcardReversed ? 'word' : 'image';
        card.setAttribute('aria-label', `Flashcard for ${cardData.word}. Showing ${initialSide} side. Press space or enter to flip.`);

        const visualFrontFace = document.createElement('div');
        visualFrontFace.className = 'flashcard-front';

        const visualBackFace = document.createElement('div');
        visualBackFace.className = 'flashcard-back';

        const imageContainer = document.createElement('div');
        imageContainer.className = 'image-container';
        if (cardData.imageDataUrl) {
            const img = document.createElement('img');
            img.src = cardData.imageDataUrl;
            img.alt = `Image for ${cardData.word}`;
            img.onerror = function() {
                this.src='data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8px" fill="%23666"%3EError%3C/text%3E%3C/svg%3E';
                this.alt='Image load error';
            };
            imageContainer.appendChild(img);
        } else {
            const noImagePlaceholder = document.createElement('span');
            noImagePlaceholder.className = 'placeholder-text';
            noImagePlaceholder.textContent = 'No Image Available';
            imageContainer.appendChild(noImagePlaceholder);
        }

        const wordDisplay = document.createElement('span');
        wordDisplay.className = 'word-display';
        wordDisplay.textContent = cardData.word;

        let playButtonForImageSide = null;
        let playButtonForWordSide = null;

        if (cardData.audioType !== 'none') {
            playButtonForImageSide = createPlayAudioButton(cardData, `audio-img-${uniqueIdSuffix}`, 'image side');
            playButtonForWordSide = createPlayAudioButton(cardData, `audio-word-${uniqueIdSuffix}`, 'word side');
        }

        if (flashcardReversed) {
            visualFrontFace.appendChild(wordDisplay);
            if (playButtonForWordSide) visualFrontFace.appendChild(playButtonForWordSide);
            visualBackFace.appendChild(imageContainer);
            if (playButtonForImageSide) visualBackFace.appendChild(playButtonForImageSide);
        } else {
            visualFrontFace.appendChild(imageContainer);
            if (playButtonForImageSide) visualFrontFace.appendChild(playButtonForImageSide);
            visualBackFace.appendChild(wordDisplay);
            if (playButtonForWordSide) visualBackFace.appendChild(playButtonForWordSide);
        }

        card.appendChild(visualFrontFace);
        card.appendChild(visualBackFace);

        const flipCard = () => {
            card.classList.toggle('is-flipped');
            const isFlipped = card.classList.contains('is-flipped');
            let currentVisibleSide;
            if (flashcardReversed) {
                currentVisibleSide = isFlipped ? 'image' : 'word';
            } else {
                currentVisibleSide = isFlipped ? 'word' : 'image';
            }
            card.setAttribute('aria-label', `Flashcard for ${cardData.word}. Showing ${currentVisibleSide} side. Press space or enter to flip.`);
        };

        card.addEventListener('click', flipCard);
        card.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                flipCard();
            }
        });

        outerContainer.appendChild(card);
        return outerContainer;
    }

    function flipAllFlashcards() {
        if (!flashcardContainer) return;
        const flashcards = flashcardContainer.querySelectorAll('.flashcard');
        flashcards.forEach(cardElement => {
            const isFlipped = cardElement.classList.toggle('is-flipped');
            // Find card data to update ARIA label correctly
            // This assumes cardElement might have a dataset attribute linking to cardData, or you find it via index
            // For simplicity, this part of ARIA update on flipAll might need refinement if cardData isn't easily accessible here
            // const cardData = flashcardDeck.find(...); // Logic to find cardData
            // if (cardData) { ... update aria-label ... }
        });
    }

    function shuffleAndRenderFlashcards() {
        flashcardDeck = shuffleArray([...currentCards]);
        _renderFlashcardDeck();
    }

    function toggleReverseFlashcards() {
        if(reverseFlashcardsToggle) flashcardReversed = reverseFlashcardsToggle.checked;
        renderFlashcardView();
    }


    // --- Memory Game Mode ---
    let memoryGameCardsArray = [];

    function startNewMemoryGame() {
        if(!memoryGameContainer || !newMemoryGameButton || !memoryGameFeedback || !memoryGameDifficultySelect) return;
        memoryGameContainer.innerHTML = "";
        displayInstructions('memoryGame');
        provideFeedback(memoryGameFeedback, "", "info");

        if (!activeSetName || currentCards.length < 2) {
            if(memoryGameEmptyMessage) memoryGameContainer.appendChild(memoryGameEmptyMessage);
            if(newMemoryGameButton) newMemoryGameButton.textContent = "New Game / Shuffle";
            if(newMemoryGameButton) newMemoryGameButton.disabled = true;
            if(memoryGameDifficultySelect) memoryGameDifficultySelect.disabled = true;
            return;
        }
        if(newMemoryGameButton) newMemoryGameButton.disabled = false;
        if(memoryGameDifficultySelect) memoryGameDifficultySelect.disabled = false;
        if(newMemoryGameButton) newMemoryGameButton.textContent = "New Game / Shuffle";

        let numPairsToUse;
        const difficulty = memoryGameDifficultySelect.value;
        if (difficulty === "all") {
            numPairsToUse = currentCards.length;
        } else {
            numPairsToUse = parseInt(difficulty, 10);
        }
        numPairsToUse = Math.max(2, Math.min(numPairsToUse, currentCards.length));
        if (currentCards.length < numPairsToUse && difficulty !== "all") {
            provideFeedback(memoryGameFeedback, `Not enough unique cards for ${numPairsToUse} pairs. Using all ${currentCards.length} available pairs.`, "warning");
            numPairsToUse = currentCards.length;
        }
         if (numPairsToUse < 2) {
            provideFeedback(memoryGameFeedback, `Need at least 2 pairs to play. Current set has ${currentCards.length} cards.`, "error");
            if(memoryGameEmptyMessage) {
                 memoryGameContainer.innerHTML = "";
                 memoryGameContainer.appendChild(memoryGameEmptyMessage);
            }
            if(newMemoryGameButton) newMemoryGameButton.disabled = true;
            return;
        }

        memoryGameState = {
            firstCardFlipped: null,
            secondCardFlipped: null,
            lockBoard: false,
            matchedPairsCount: 0,
            totalPairsInGame: numPairsToUse
        };

        const cardsForThisGame = shuffleArray([...currentCards]).slice(0, numPairsToUse);

        memoryGameCardsArray = [];
        cardsForThisGame.forEach(card => {
            memoryGameCardsArray.push({ ...card, uniqueGameId: card.id + '_copy1', matchId: card.id });
            memoryGameCardsArray.push({ ...card, uniqueGameId: card.id + '_copy2', matchId: card.id });
        });
        memoryGameCardsArray = shuffleArray(memoryGameCardsArray);
        renderMemoryGameView();
    }

    function renderMemoryGameView() {
        if (!memoryGameContainer) return;
        memoryGameContainer.innerHTML = "";
        if (memoryGameCardsArray.length === 0 && memoryGameEmptyMessage) {
             memoryGameContainer.appendChild(memoryGameEmptyMessage);
             return;
        }
        memoryGameCardsArray.forEach((cardData, index) => {
            memoryGameContainer.appendChild(createMemoryCardElement(cardData, `mg-${index}`));
        });
    }

    function createMemoryCardElement(cardData, uniqueIdSuffix) {
        const outerContainer = document.createElement('div');
        outerContainer.className = 'memory-card-container';

        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.matchId = cardData.matchId;
        card.dataset.uniqueGameId = cardData.uniqueGameId;
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-roledescription', 'memory card');
        card.setAttribute('aria-label', `Memory card, face down. Double-tap or press space/enter to flip.`);

        const front = document.createElement('div');
        front.className = 'flashcard-front';

        const imageContainer = document.createElement('div');
        imageContainer.className = 'image-container';

        if (cardData.imageDataUrl) {
            const img = document.createElement('img');
            img.src = cardData.imageDataUrl;
            img.alt = `Image of ${cardData.word}`;
            img.onerror = function() {
                this.src='data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8px" fill="%23666"%3EError%3C/text%3E%3C/svg%3E';
                this.alt='Image load error';
            };
            imageContainer.appendChild(img);
        } else {
            const noImagePlaceholder = document.createElement('span');
            noImagePlaceholder.className = 'placeholder-text';
            noImagePlaceholder.textContent = 'No Img';
            imageContainer.appendChild(noImagePlaceholder);
        }
        front.appendChild(imageContainer);

        const bottomContent = document.createElement('div');
        bottomContent.className = 'bottom-content';

        const wordLabel = document.createElement('span');
        wordLabel.className = 'word-label';
        wordLabel.textContent = cardData.word;
        bottomContent.appendChild(wordLabel);

        if (cardData.audioType !== 'none') {
            const playButton = createPlayAudioButton(cardData, `audio-mem-${uniqueIdSuffix}`, 'face');
            bottomContent.appendChild(playButton);
        }
        front.appendChild(bottomContent);

        const back = document.createElement('div');
        back.className = 'flashcard-back';
        const backSymbol = document.createElement('span');
        backSymbol.textContent = '?';
        back.setAttribute('aria-hidden', 'true');
        back.appendChild(backSymbol);

        card.appendChild(front);
        card.appendChild(back);

        card.addEventListener('click', handleMemoryCardClick);
        card.addEventListener('keydown', (e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !card.classList.contains('is-flipped') && !card.classList.contains('matched') && !memoryGameState.lockBoard) {
                e.preventDefault();
                handleMemoryCardClick({ currentTarget: card });
            }
        });

        outerContainer.appendChild(card);
        return outerContainer;
    }

    function handleMemoryCardClick(event) {
        const clickedCard = event.currentTarget;
        if (memoryGameState.lockBoard || clickedCard.classList.contains('matched') || clickedCard === memoryGameState.firstCardFlipped) return;

        clickedCard.classList.add('is-flipped');
        const cardWord = clickedCard.querySelector('.word-label')?.textContent || 'card';
        clickedCard.setAttribute('aria-label', `Memory card for ${cardWord}. Face up.`);

        if (!memoryGameState.firstCardFlipped) {
            memoryGameState.firstCardFlipped = clickedCard;
            return;
        }
        memoryGameState.secondCardFlipped = clickedCard;
        memoryGameState.lockBoard = true;
        checkForMatch();
    }

    function checkForMatch() {
        const isMatch = memoryGameState.firstCardFlipped.dataset.matchId === memoryGameState.secondCardFlipped.dataset.matchId;
        if (isMatch) {
            disableMatchedMemoryCards();
        } else {
            unflipMismatchedMemoryCards();
        }
    }

    function disableMatchedMemoryCards() {
        const first = memoryGameState.firstCardFlipped;
        const second = memoryGameState.secondCardFlipped;

        first.classList.add('matched');
        second.classList.add('matched');

        first.setAttribute('aria-label', `Memory card for ${first.querySelector('.word-label')?.textContent || 'card'}. Matched.`);
        second.setAttribute('aria-label', `Memory card for ${second.querySelector('.word-label')?.textContent || 'card'}. Matched.`);
        first.setAttribute('tabindex', '-1');
        second.setAttribute('tabindex', '-1');

        const cardDataForAudio = currentCards.find(c => c.id === first.dataset.matchId);
        if (cardDataForAudio && cardDataForAudio.audioType !== 'none') {
            setTimeout(() => {
                if (cardDataForAudio.audioType === 'file' && cardDataForAudio.audioDataUrl) {
                    isSpeaking = true;
                    const audioElement = new Audio(cardDataForAudio.audioDataUrl);
                    audioElement.onended = () => isSpeaking = false;
                    audioElement.onerror = () => isSpeaking = false;
                    audioElement.play().catch(e => {
                        isSpeaking = false;
                        console.error("Error playing match audio:", e);
                    });
                } else if (cardDataForAudio.audioType === 'tts' && cardDataForAudio.ttsText) {
                    const ttsToUse = cardDataForAudio.ttsParams || currentTtsConfig || DEFAULT_TTS_CONFIG;
                    const isGoogleVoice = googleVoices.some(v => v.name === ttsToUse.voiceName);
                    if (isGoogleVoice && GOOGLE_TTS_API_KEY) {
                        const googleVoiceDetails = googleVoices.find(v => v.name === ttsToUse.voiceName);
                        const googleParams = {
                            voiceName: googleVoiceDetails.name,
                            languageCode: googleVoiceDetails.languageCodes[0],
                            rate: ttsToUse.rate,
                            pitch: ttsToUse.pitch
                        };
                        speakTextWithGoogleAPI(cardDataForAudio.ttsText, googleParams);
                    } else if (window.speechSynthesis) { // Fallback to browser
                        const synth = window.speechSynthesis;
                        if (synth.speaking) synth.cancel();
                        isSpeaking = true;
                        const utterThis = new SpeechSynthesisUtterance(cardDataForAudio.ttsText);
                        const browserVoice = window.speechSynthesis.getVoices().find(v => v.name === ttsToUse.voiceName);
                        if (browserVoice) utterThis.voice = browserVoice;
                        utterThis.rate = ttsToUse.rate || 1;
                        utterThis.pitch = ttsToUse.pitch || 1;
                        utterThis.onended = () => isSpeaking = false;
                        utterThis.onerror = () => isSpeaking = false;
                        synth.speak(utterThis);
                    }
                }
            }, CONFIG.MEMORY_MATCH_AUDIO_DELAY_MS);
        }

        memoryGameState.matchedPairsCount++;
        resetMemoryGameBoardTurnState();
        if (memoryGameState.matchedPairsCount === memoryGameState.totalPairsInGame) {
            if (memoryGameFeedback) provideFeedback(memoryGameFeedback, `Congratulations! You found all ${memoryGameState.totalPairsInGame} pairs!`, "success");
            if(newMemoryGameButton) newMemoryGameButton.textContent = "Play Again?";
        }
    }

    function unflipMismatchedMemoryCards() {
        setTimeout(() => {
            const first = memoryGameState.firstCardFlipped;
            const second = memoryGameState.secondCardFlipped;
            if (first) {
                first.classList.remove('is-flipped');
                first.setAttribute('aria-label', `Memory card, face down. For ${first.querySelector('.word-label')?.textContent || 'card'}.`);
            }
            if (second) {
                second.classList.remove('is-flipped');
                second.setAttribute('aria-label', `Memory card, face down. For ${second.querySelector('.word-label')?.textContent || 'card'}.`);
            }
            resetMemoryGameBoardTurnState();
        }, CONFIG.MEMORY_UNFLIP_DELAY_MS);
    }

    function resetMemoryGameBoardTurnState() {
        memoryGameState.firstCardFlipped = null;
        memoryGameState.secondCardFlipped = null;
        memoryGameState.lockBoard = false;
    }

    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    // --- Initialize ---
    initializeApp();
});

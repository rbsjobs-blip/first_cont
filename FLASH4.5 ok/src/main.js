// script.js

// --- CUSTOMIZATION GUIDANCE FOR TEACHERS (JavaScript) ---
// - Generally, teachers should not need to modify this file unless they are comfortable with JavaScript.
// - Most customizable text content is in the HTML (index.html) or managed through the app's UI.
// - Default messages for empty states or feedback *could* be changed here if not configurable via UI,
//   but it's preferable to manage these in the HTML or through UI settings where possible.
// - Advanced: If specific game logic needs minor tweaks (e.g., flip delay in memory game),
//   those constants might be found and adjusted carefully.

// Service imports
import { exportApp } from './modules/services/AppExporter.js';

// UI module imports
import { provideFeedback } from './modules/ui/FeedbackManager.js';
import * as DOM from './modules/ui/DOMHelpers.js';
import { initializeLazyLoading, observeLazyImages } from './modules/ui/ImageLazyLoader.js';
import { initializeBatchPreview, show as showBatchPreview } from './modules/ui/BatchPreviewManager.js';

// Error handling import
import { errorHandler } from './modules/handlers/ErrorHandler.js';

// State management imports
import { getState, setState } from './src/modules/state/StateManager.js';

// Utility imports
import { CONFIG } from './src/utils/constants.js';
import { sanitizeFilenameForWord, debounce } from './src/utils/helpers.js';

// Card module imports
import { validateCardInputs, validateMediaFile } from './src/modules/cards/CardValidator.js';
import { resizeImage, readFileAsDataURL } from './src/modules/cards/MediaProcessor.js';
import { generateUniqueId, buildCardData, addOrUpdateCardInList, deleteCardFromList } from './src/modules/cards/CardManager.js';

document.addEventListener('DOMContentLoaded', () => {
    // --- Global State & Configuration ---
    // NOTE: This key is duplicated from LocalStorageService.js as a temporary fix for Phase 0.
    // The proper refactoring in Phase 1 will remove this duplication.
    const LOCAL_STORAGE_KEY = 'interactiveLearningToolCardSets_v2.4_improved';
    const DEFAULT_TTS_CONFIG = { voiceName: null, rate: 1, pitch: 1 };

    // --- Global State is now managed by StateManager.js ---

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
    let memoryCardsRevealed = false; // Tracks if cards are globally revealed by the button

    

    // --- DOM Elements ---
    const creatorTabButton = DOM.getElement('creatorTabButton');
    const flashcardTabButton = DOM.getElement('flashcardTabButton');
    const memoryGameTabButton = DOM.getElement('memoryGameTabButton');
    const creatorTab = DOM.getElement('creatorTab');
    const flashcardTab = DOM.getElement('flashcardTab');
    const memoryGameTab = DOM.getElement('memoryGameTab');
    const renameSetButton = DOM.getElement('renameSetButton'); // Added

    const newSetNameInput = DOM.getElement('newSetName');
    const createNewSetButton = DOM.getElement('createNewSetButton');
    const exportAppButton = DOM.getElement('exportAppButton');
    
    const cardFrontColorInput = DOM.getElement('cardFrontColor');
    const cardBackColorInput = DOM.getElement('cardBackColor');
    const setManagementFeedback = DOM.getElement('setManagementFeedback');
    const currentSetNameDisplay = DOM.getElement('currentSetNameDisplay');

    const editingCardIdInput = DOM.getElement('editingCardIdInput');
    const imageInput = DOM.getElement('imageInput');
    const currentImagePreview = DOM.getElement('currentImagePreview');
    const currentImageFilename = DOM.getElement('currentImageFilename');
    const clearImageButton = DOM.getElement('clearImageButton');
    const wordInput = DOM.getElement('wordInput');
    const audioSourceFileRadio = DOM.getElement('audioSourceFile');
    const audioSourceTTSRadio = DOM.getElement('audioSourceTTS');
    const fileAudioGroup = DOM.getElement('fileAudioGroup');
    const audioInput = DOM.getElement('audioInput');
    const currentAudioFilename = DOM.getElement('currentAudioFilename');
    const clearAudioButton = DOM.getElement('clearAudioButton');
    const ttsAudioGroup = DOM.getElement('ttsAudioGroup');
    const ttsVoiceSelect = DOM.getElement('ttsVoice');
    const ttsRateInput = DOM.getElement('ttsRate');
    const ttsPitchInput = DOM.getElement('ttsPitch');
    const previewTTSButton = DOM.getElement('previewTTSButton');
    const ttsFeedback = DOM.getElement('ttsFeedback');
    const addOrUpdateCardButton = DOM.getElement('addOrUpdateCardButton');
    const cardCreationFeedback = DOM.getElement('cardCreationFeedback');

    const ttsRateValueDisplay = DOM.getElement('ttsRateValueDisplay');
    const ttsPitchValueDisplay = DOM.getElement('ttsPitchValueDisplay');

    const setInstructionsInput = DOM.getElement('setInstructionsInput');
    const createdCardsListDiv = DOM.getElement('createdCardsList');
    const noCardsInSetMessage = DOM.getElement('noCardsInSetMessage');

    const flashcardInstructionsDisplay = DOM.getElement('flashcardInstructionsDisplay');
    const flipAllButton = DOM.getElement('flipAllButton');
    const shuffleDeckButton = DOM.getElement('shuffleDeckButton');
    const reverseFlashcardsToggle = DOM.getElement('reverseFlashcardsToggle');
    const studyModeSelect = DOM.getElement('studyModeSelect');
    const flashcardContainer = DOM.getElement('flashcardContainer');
    const flashcardEmptyMessage = flashcardContainer ? flashcardContainer.querySelector('.empty-message') : null;

    const memoryGameInstructionsDisplay = DOM.getElement('memoryGameInstructionsDisplay');
    const memoryGameDifficultySelect = DOM.getElement('memoryGameDifficulty');
    const revealMemoryCardsButton = DOM.getElement('revealMemoryCardsButton');
    const newMemoryGameButton = DOM.getElement('newMemoryGameButton');
    const memoryGameFeedback = DOM.getElement('memoryGameFeedback');
    const memoryGameContainer = DOM.getElement('memoryGameContainer');
    const memoryGameEmptyMessage = memoryGameContainer ? memoryGameContainer.querySelector('.empty-message') : null;

    const activeSetDisplayElements = document.querySelectorAll('.activeSetDisplay');
    const currentYearSpan = DOM.getElement('currentYear');

    // --- Browser TTS Integration ---
    const synth = window.speechSynthesis;
    let browserVoices = [];

    // Example of a new helper function (conceptual) - This comment seems to belong with the function below or could be removed if not relevant.
    function updateStudyAndGameTabAvailability() {
        const hasEnoughCardsForFlashcards = activeSetName && currentCards.length > 0;
        const hasEnoughCardsForMemory = activeSetName && currentCards.length >= 2;

        if (flashcardTabButton) {
            flashcardTabButton.disabled = !hasEnoughCardsForFlashcards;
            flashcardTabButton.setAttribute('aria-disabled', String(!hasEnoughCardsForFlashcards));
        }
        if (memoryGameTabButton) {
            memoryGameTabButton.disabled = !hasEnoughCardsForMemory;
            memoryGameTabButton.setAttribute('aria-disabled', String(!hasEnoughCardsForMemory));
        }
    }
    // Then call this function in places like loadSet, handleAddOrUpdateCard, handleDeleteCardFromList.

    function initializeApp() {
        console.log("Initializing Interactive Learning Tool v3.0 (Standalone Generator)...");
        if (currentYearSpan) currentYearSpan.textContent = new Date().getFullYear();

        setupEventListeners();
        populateBrowserVoiceList();
        initializeLazyLoading();
        initializeBatchPreview();

        handleCreateNewSet("Untitled Set", false);

        switchTab('creatorTab');
        const { editingCardId, currentCards } = getState();
        DOM.updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, editingCardId, currentCards);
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
        if (exportAppButton) exportAppButton.addEventListener('click', exportApp);
        if (exportAppButton) exportAppButton.addEventListener('click', exportApp);
        

        if (setInstructionsInput) {
            setInstructionsInput.addEventListener('input', debounce((e) => {
                const { activeSetName } = getState();
                if (activeSetName) {
                    setState({ currentInstructions: e.target.value });
                }
            }, 300)); // Debounce by 300ms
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
            radio.addEventListener('change', () => DOM.updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, editingCardId, currentCards));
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
                const files = imageInput.files;
                if (files.length > 1) {
                    // Show the preview modal instead of processing immediately
                    showBatchPreview(files, (confirmedFiles) => {
                        handleBatchImageUpload(confirmedFiles);
                    });
                    if (currentImageFilename) currentImageFilename.textContent = `${files.length} files selected for batch processing.`;
                    if (clearImageButton) clearImageButton.style.display = 'inline-block';
                } else if (files.length === 1) {
                    // Handle single file upload (existing logic)
                    if (clearImageButton) clearImageButton.style.display = 'inline-block';
                    if (currentImageFilename) currentImageFilename.textContent = files[0].name;
                } else { // No files selected
                    if (currentImageFilename) currentImageFilename.textContent = "";
                    if (clearImageButton) clearImageButton.style.display = 'none';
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
        if (studyModeSelect) studyModeSelect.addEventListener('change', renderFlashcardView); // Re-render on mode change

        if (newMemoryGameButton) newMemoryGameButton.addEventListener('click', startNewMemoryGame);
        if (revealMemoryCardsButton) revealMemoryCardsButton.addEventListener('click', handleRevealMemoryCards);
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
    

    

    function resetTTSControlsToSetDefault() {
        const { currentTtsConfig } = getState(); // Get state from manager
        if (ttsRateInput) ttsRateInput.value = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchInput) ttsPitchInput.value = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;
        if (ttsRateValueDisplay) ttsRateValueDisplay.textContent = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;

        if (ttsVoiceSelect && browserVoices.length > 0) {
            if (currentTtsConfig.voiceName && browserVoices.some(v => v.name === currentTtsConfig.voiceName)) {
                ttsVoiceSelect.value = currentTtsConfig.voiceName;
            } else if (ttsVoiceSelect.options.length > 0) {
                ttsVoiceSelect.selectedIndex = 0;
            }
        }
    }

    function handleCreateNewSet(defaultName = null, showFeedback = true) {
        if (!newSetNameInput || !setManagementFeedback || !setInstructionsInput) return;
        resetCardCreationForm();

        const setName = defaultName || newSetNameInput.value.trim();
        
        if (!setName) {
            if (showFeedback) provideFeedback(setManagementFeedback, "Please enter a name for the new set.", "error");
            return;
        }

        const newSetData = { cards: [], instructions: "", ttsConfig: { ...DEFAULT_TTS_CONFIG }, customColors: null };
        const newCardSets = { [setName]: newSetData };

        setState({
            activeSetName: setName,
            currentCards: newSetData.cards,
            currentInstructions: newSetData.instructions,
            currentTtsConfig: newSetData.ttsConfig,
            currentSetCustomColors: newSetData.customColors,
            cardSets: newCardSets
        });

        DOM.applyDefaultCardColors(cardFrontColorInput, cardBackColorInput);
        DOM.displayActiveSetName(setName, currentSetNameDisplay, activeSetDisplayElements, null, renameSetButton);
        DOM.renderCardPreviews(createdCardsListDiv, [], noCardsInSetMessage);
        if(setInstructionsInput) setInstructionsInput.value = "";
        resetTTSControlsToSetDefault();
        if(newSetNameInput) newSetNameInput.value = "";
        if (showFeedback) {
            provideFeedback(setManagementFeedback, `Workspace ready for set: "${setName}".`, "success");
        }
        DOM.disableStudyAndGameTabs(true, flashcardTabButton, memoryGameTabButton);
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

    

    function resetTTSControlsToSetDefault() {
        const { currentTtsConfig } = getState(); // Get state from manager
        if (ttsRateInput) ttsRateInput.value = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchInput) ttsPitchInput.value = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;
        if (ttsRateValueDisplay) ttsRateValueDisplay.textContent = currentTtsConfig.rate || DEFAULT_TTS_CONFIG.rate;
        if (ttsPitchValueDisplay) ttsPitchValueDisplay.textContent = currentTtsConfig.pitch || DEFAULT_TTS_CONFIG.pitch;

        if (ttsVoiceSelect && browserVoices.length > 0) {
            if (currentTtsConfig.voiceName && browserVoices.some(v => v.name === currentTtsConfig.voiceName)) {
                ttsVoiceSelect.value = currentTtsConfig.voiceName;
            } else if (ttsVoiceSelect.options.length > 0) {
                ttsVoiceSelect.selectedIndex = 0;
                // This line was causing a bug where the state was mutated directly.
                // The state should be updated via setState in the calling function if needed.
                // currentTtsConfig.voiceName = ttsVoiceSelect.value;
            }
        }
    }

    function handleSaveCurrentSet() {
        if (!setManagementFeedback) return;
        const { activeSetName, editingCardId, currentCards, currentInstructions } = getState(); // Get state from manager

        if (!activeSetName) {
            provideFeedback(setManagementFeedback, "No active set to save. Please create or load a set first.", "error");
            return;
        }
        if (editingCardId) {
            provideFeedback(cardCreationFeedback, "Please finish editing the current card (Update or cancel by reloading set) before saving the set.", "warning");
            return;
        }

        const newTtsConfig = {
            voiceName: ttsVoiceSelect ? ttsVoiceSelect.value : DEFAULT_TTS_CONFIG.voiceName,
            rate: ttsRateInput ? parseFloat(ttsRateInput.value) : DEFAULT_TTS_CONFIG.rate,
            pitch: ttsPitchInput ? parseFloat(ttsPitchInput.value) : DEFAULT_TTS_CONFIG.pitch
        };

        const frontColor = cardFrontColorInput ? cardFrontColorInput.value : getComputedStyle(document.documentElement).getPropertyValue('--card-front-bg-default').trim();
        const backColor = cardBackColorInput ? cardBackColorInput.value : getComputedStyle(document.documentElement).getPropertyValue('--card-back-bg-default').trim();
        const newCustomColors = { front: frontColor, back: backColor };

        const { cardSets } = getState();
        const newCardSets = {
            ...cardSets,
            [activeSetName]: {
                cards: JSON.parse(JSON.stringify(currentCards)),
                instructions: currentInstructions,
                ttsConfig: { ...newTtsConfig },
                customColors: { ...newCustomColors }
            }
        };

        setState({
            cardSets: newCardSets,
            currentTtsConfig: newTtsConfig,
            currentSetCustomColors: newCustomColors
        });

        const result = saveCardSetsToLocalStorage(newCardSets); // Pass the data to be saved
        if (result.success) {
            if (activeSetName && newCardSets[activeSetName] && setManagementFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
        } else {
            if (setManagementFeedback) provideFeedback(setManagementFeedback, result.error, "error");
        }
    }
    function handleDeleteCurrentSet() {
        if (!setManagementFeedback || !cardSetSelect || !setInstructionsInput) return;
        resetCardCreationForm();

        const { activeSetName, cardSets } = getState(); // Get state from manager

        if (!activeSetName) {
            provideFeedback(setManagementFeedback, "No active set to delete.", "error");
            return;
        }
        if (confirm(`Are you sure you want to delete the set "${activeSetName}"? This cannot be undone.`)) {
            const deletedSetName = activeSetName;
            
            const newCardSets = { ...cardSets };
            delete newCardSets[deletedSetName];

            setState({
                cardSets: newCardSets,
                activeSetName: null, // Reset active set
                currentCards: [],
                currentInstructions: "",
                currentTtsConfig: { ...DEFAULT_TTS_CONFIG },
                currentSetCustomColors: null
            });

            const result = saveCardSetsToLocalStorage(newCardSets);
            if (!result.success) {
                provideFeedback(setManagementFeedback, result.error, "error");
            }

            updateSetSelectorDropdown();

            const remainingSetNames = Object.keys(newCardSets);
            if (remainingSetNames.length > 0) {
                if(cardSetSelect) cardSetSelect.value = remainingSetNames[0];
                loadSet(remainingSetNames[0]);
            } else {
                const { activeSetName, currentCards } = getState();
                DOM.displayActiveSetName(activeSetName, currentSetNameDisplay, activeSetDisplayElements, exportSetButton, renameSetButton);
                DOM.renderCardPreviews(createdCardsListDiv, currentCards, noCardsInSetMessage);
                if(setInstructionsInput) setInstructionsInput.value = "";
                resetTTSControlsToSetDefault();
                DOM.applyDefaultCardColors(cardFrontColorInput, cardBackColorInput);
                DOM.disableStudyAndGameTabs(true, flashcardTabButton, memoryGameTabButton);
                DOM.updateSetActionButtonsState(false, saveSetButton, deleteSetButton, exportSetButton, renameSetButton);
            }
            provideFeedback(setManagementFeedback, `Set "${deletedSetName}" deleted.`, "info");
        }
    }

    function handleExportSet() {
        const { activeSetName, cardSets, editingCardId } = getState(); // Get state from manager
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
                if (!e.target.result) {
                    throw new Error("O arquivo está vazio ou não pôde ser lido.");
                }
                const importedSetData = JSON.parse(e.target.result);

                // Stricter validation
                if (typeof importedSetData !== 'object' || importedSetData === null || !('cards' in importedSetData) || !('instructions' in importedSetData) || !('ttsConfig' in importedSetData)) {
                    throw new Error("Formato de arquivo inválido. Faltam propriedades obrigatórias (cards, instructions, ttsConfig).");
                }
                if (!Array.isArray(importedSetData.cards)) {
                    throw new Error("Arquivo de conjunto inválido: a propriedade 'cards' deve ser um array.");
                }

                let importSetName = file.name.replace(/\.json$/i, '').replace(/[^a-z0-9 _-]/gi, ''); // Sanitize

                const { cardSets } = getState(); // Get state from manager

                if (cardSets[importSetName]) {
                    if (!confirm(`Um conjunto chamado \"${importSetName}\" já existe. Deseja sobrescrevê-lo?`)) {
                        provideFeedback(setManagementFeedback, "Importação cancelada.", "info");
                        return;
                    }
                }

                const newSetData = {
                    cards: importedSetData.cards.map(card => ({ ...card, id: card.id || generateUniqueId() })),
                    instructions: importedSetData.instructions || "",
                    ttsConfig: { ...DEFAULT_TTS_CONFIG, ...(importedSetData.ttsConfig || {}) },
                    customColors: importedSetData.customColors || null
                };

                const newCardSets = { ...cardSets, [importSetName]: newSetData };
                setState({ cardSets: newCardSets });

                saveCardSetsToLocalStorage(newCardSets, false);
                updateSetSelectorDropdown();
                if(cardSetSelect) cardSetSelect.value = importSetName;
                loadSet(importSetName);
                provideFeedback(setManagementFeedback, `Conjunto \"${importSetName}\" importado com sucesso.`, "success");

            } catch (error) {
                const userMessage = error instanceof SyntaxError
                    ? "Falha ao importar: O arquivo não é um JSON válido."
                    : `Falha ao importar: ${error.message}`;
                errorHandler.handle(error, userMessage);
            } finally {
                if(importSetFile) importSetFile.value = "";
            }
        };
        reader.onerror = () => {
            const error = new Error(`FileReader failed with state: ${reader.readyState} and error: ${reader.error}`);
            errorHandler.handle(error, "Ocorreu um erro ao tentar ler o arquivo selecionado.");
            if(importSetFile) importSetFile.value = "";
        };
        reader.readAsText(file);
    }

    function handleRenameSet() {
        const { activeSetName, cardSets, editingCardId } = getState(); // Get state from manager
        if (!activeSetName || !cardSets[activeSetName]) {
            provideFeedback(setManagementFeedback, "No active set loaded to rename.", "error");
            return;
        }
        if (editingCardId) {
            provideFeedback(cardCreationFeedback, "Please finish editing the current card before renaming the set.", "warning");
            return;
        }

        const newName = prompt(`Enter new name for the set "${activeSetName}":`, activeSetName);
        if (newName === null || newName.trim() === "") {
            provideFeedback(setManagementFeedback, "Rename cancelled or empty name provided.", "info");
            return;
        }
        const trimmedNewName = newName.trim();
        if (trimmedNewName === activeSetName) {
            provideFeedback(setManagementFeedback, "New name is the same as the current name. No changes made.", "info");
            return;
        }
        if (cardSets[trimmedNewName]) {
            provideFeedback(setManagementFeedback, `A set named "${trimmedNewName}" already exists. Choose a different name.`, "error");
            return;
        }

        // Proceed with rename
        const newCardSets = { ...cardSets };
        newCardSets[trimmedNewName] = newCardSets[activeSetName];
        delete newCardSets[activeSetName];
        
        setState({ cardSets: newCardSets, activeSetName: trimmedNewName });

        saveCardSetsToLocalStorage(newCardSets); // Will show its own success message
        updateSetSelectorDropdown();
        if(cardSetSelect) cardSetSelect.value = trimmedNewName;
        DOM.displayActiveSetName(trimmedNewName, currentSetNameDisplay, activeSetDisplayElements, exportSetButton, renameSetButton);
        provideFeedback(setManagementFeedback, `Set renamed to "${trimmedNewName}".`, "success");
    }

    function handleClearAllSets() {
        const { cardSets } = getState(); // Get state from manager
        if (Object.keys(cardSets).length === 0) {
            provideFeedback(setManagementFeedback, "No sets to clear.", "info");
            return;
        }
        if (confirm("Are you sure you want to delete ALL card sets? This action cannot be undone.")) {
            const emptySets = {};
            setState({
                cardSets: emptySets,
                activeSetName: null,
                currentCards: [],
                currentInstructions: "",
                currentTtsConfig: { ...DEFAULT_TTS_CONFIG },
                currentSetCustomColors: null,
                editingCardId: null
            });
            
            loadSet(null); // This will clear UI state
            updateSetSelectorDropdown();
            saveCardSetsToLocalStorage(emptySets, false); // Save empty sets, no success message
            provideFeedback(setManagementFeedback, "All card sets have been cleared.", "success");
        }
    }


    function saveCardSetsToLocalStorage(setsToSave, showFeedback = true) {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(setsToSave));
            const { activeSetName } = getState();
            if (activeSetName && setsToSave[activeSetName] && setManagementFeedback && showFeedback) {
                provideFeedback(setManagementFeedback, `Set "${activeSetName}" saved successfully.`, "success");
            }
            return { success: true };
        } catch (e) {
            console.error("Error saving to Local Storage:", e);
            let errorMessage = "Could not save sets. Local Storage might be full or disabled.";
            if (e.name === 'QuotaExceededError') {
                const currentDataSize = new TextEncoder().encode(JSON.stringify(setsToSave)).length / (1024 * 1024);
                errorMessage = `Error: Browser storage limit reached (~${CONFIG.LOCAL_STORAGE_APPROX_LIMIT_MB}MB per site). Your set (${currentDataSize.toFixed(2)}MB) is too large. Try reducing image/audio file sizes, having fewer cards, or splitting your set into smaller ones.`;
            } else {
                errorMessage = `Error saving set: ${e.message || 'Unknown error'}.`;
            }
            if (setManagementFeedback) provideFeedback(setManagementFeedback, errorMessage, "error");
            return { success: false, error: errorMessage };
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
                    if (typeof parsedSets[setName].customColors === 'undefined') parsedSets[setName].customColors = null;
                    // Ensure cards have IDs (for older sets that might not)
                    parsedSets[setName].cards.forEach(card => {
                        if (!card.id) card.id = generateUniqueId();
                    });
                });
                setState({ cardSets: parsedSets });
            } catch (e) {
                console.error("Error parsing sets from Local Storage:", e);
                setState({ cardSets: {} });
                if (setManagementFeedback) provideFeedback(setManagementFeedback, "Could not load previously saved sets due to data error. Data might be corrupted.", "error");
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }

    function updateSetSelectorDropdown() {
        if(!cardSetSelect) return;
        const { cardSets, activeSetName } = getState(); // Get state from manager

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
        if (clearAllSetsButton) { // Centralized management of this button's state
            clearAllSetsButton.disabled = Object.keys(cardSets).length === 0;
        }
    }

    

    

    

    async function handleBatchImageUpload(confirmedFiles) {
        const { activeSetName, currentCards, currentTtsConfig } = getState(); // Get state from manager

        if (!activeSetName) {
            provideFeedback(cardCreationFeedback, "Please create or load a set before batch adding cards.", "error");
            if (imageInput) imageInput.value = ""; // Clear the input
            return;
        }
        if (!confirmedFiles || confirmedFiles.length === 0) {
            provideFeedback(cardCreationFeedback, "No files confirmed for batch upload.", "info");
            return;
        }

        provideFeedback(cardCreationFeedback, `Starting batch processing for ${confirmedFiles.length} images...`, "info");
        if (addOrUpdateCardButton) {
            addOrUpdateCardButton.disabled = true;
            addOrUpdateCardButton.textContent = "Processing Batch...";
        }

        let newCards = [...currentCards];
        let cardsAddedCount = 0;
        const errors = [];

        for (let i = 0; i < confirmedFiles.length; i++) {
            const { file, word } = confirmedFiles[i];
            try {
                const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|gif|webp)$/i.test(file.name);
                if (!isImage) {
                    errors.push(`${file.name} (not an image)`);
                    continue;
                }

                provideFeedback(cardCreationFeedback, `Processing ${i + 1}/${confirmedFiles.length}: ${file.name}`, "info");

                const imageDataUrl = await resizeImage(file, CONFIG.MAX_IMAGE_WIDTH, CONFIG.MAX_IMAGE_HEIGHT, CONFIG.IMAGE_COMPRESSION_QUALITY);

                const cardDetails = {
                    word: word, // Use the (potentially edited) word from the preview
                    imageDataUrl: imageDataUrl,
                    audioDataUrl: null, // Batch defaults to TTS
                    useTTS: true,
                    ttsParams: { ...currentTtsConfig }
                };
                
                const cardData = buildCardData(cardDetails); // Use CardManager to build the card
                newCards.push(cardData);
                cardsAddedCount++;
            } catch (e) {
                console.error(`Error processing file ${file.name}:`, e);
                errors.push(`${file.name} (${e.message || 'unknown error'})`);
            }
        }

        setState({ currentCards: newCards }); // Update state once with all new cards

        DOM.renderCardPreviews(createdCardsListDiv, newCards, noCardsInSetMessage);
        if (imageInput) imageInput.value = ""; // Clear the file input after processing
        if (currentImageFilename) currentImageFilename.textContent = "";
        if (clearImageButton) clearImageButton.style.display = 'none';
        if (addOrUpdateCardButton) {
            addOrUpdateCardButton.disabled = false;
            addOrUpdateCardButton.textContent = "Add Card to Set";
        }

        let feedbackMessage = `Batch processing complete. ${cardsAddedCount} cards added.`;
        if (errors.length > 0) {
            feedbackMessage += ` Failed to process ${errors.length} files: ${errors.join(', ')}.`;
            provideFeedback(cardCreationFeedback, feedbackMessage, "warning");
        } else {
            provideFeedback(cardCreationFeedback, feedbackMessage + " Remember to save the set.", "success");
        }
        
        const { currentCards: finalCards } = getState();
        const hasEnoughCardsForFlashcards = finalCards.length > 0;
        const hasEnoughCardsForMemory = finalCards.length >= 2;
        DOM.disableStudyAndGameTabs(!hasEnoughCardsForFlashcards, flashcardTabButton, memoryGameTabButton);
        if (memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;
    }

    function displayInstructions(tabType) {
        const displayElement = tabType === 'flashcard' ? flashcardInstructionsDisplay : memoryGameInstructionsDisplay;
        const instructions = activeSetName && cardSets[activeSetName] ? cardSets[activeSetName].instructions : "";
        DOM.setInstructions(displayElement, instructions);
    }

    async function handleAddOrUpdateCard() {
        const { activeSetName, editingCardId, currentCards, currentTtsConfig } = getState(); // Get state from manager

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

        const validation = validateCardInputs(word);
        if (!validation.isValid) {
            provideFeedback(cardCreationFeedback, validation.message, "error");
            return;
        }

        if(addOrUpdateCardButton) {
            addOrUpdateCardButton.disabled = true;
            addOrUpdateCardButton.textContent = editingCardId ? "Updating..." : "Processing...";
        }

        try {
            let existingCard = null;
            if (editingCardId) {
                existingCard = currentCards.find(card => card.id === editingCardId);
                if (!existingCard) {
                    throw new Error("Card to edit not found.");
                }
            }

            // --- Step 1: Process Media and Gather Details ---
            let finalImageDataUrl, finalAudioDataUrl;

            if (imageFile) {
                const imageValidation = validateMediaFile(imageFile, 'image');
                if (imageValidation.level === 'warning') provideFeedback(cardCreationFeedback, imageValidation.message, "warning");
                else provideFeedback(cardCreationFeedback, "Processing image...", "info");
                finalImageDataUrl = await resizeImage(imageFile, CONFIG.MAX_IMAGE_WIDTH, CONFIG.MAX_IMAGE_HEIGHT, CONFIG.IMAGE_COMPRESSION_QUALITY);
            } else if (existingCard) {
                finalImageDataUrl = existingCard.imageDataUrl;
            } else {
                finalImageDataUrl = null;
            }

            if (audioFile) {
                const audioValidation = validateMediaFile(audioFile, 'audio');
                if (audioValidation.level === 'warning') provideFeedback(cardCreationFeedback, audioValidation.message, "warning");
                finalAudioDataUrl = await readFileAsDataURL(audioFile);
            } else if (existingCard) {
                finalAudioDataUrl = existingCard.audioDataUrl;
            } else {
                finalAudioDataUrl = null;
            }

            // --- Step 2: Build Card Data Object ---
            const cardDetails = {
                word: word,
                imageDataUrl: finalImageDataUrl,
                audioDataUrl: finalAudioDataUrl,
                useTTS: useTTS,
                ttsParams: {
                    voiceName: ttsVoiceSelect.value || currentTtsConfig.voiceName || DEFAULT_TTS_CONFIG.voiceName,
                    rate: parseFloat(ttsRateInput.value),
                    pitch: parseFloat(ttsPitchInput.value)
                }
            };

            const cardData = buildCardData(cardDetails, existingCard);

            // --- Step 3: Update the main card list ---
            const newCurrentCards = addOrUpdateCardInList(cardData, currentCards, editingCardId);
            setState({ currentCards: newCurrentCards });

            // --- Step 4: Update UI and provide feedback ---
            const feedbackMessage = editingCardId
                ? `Card "${cardData.word}" updated. Remember to save the set.`
                : `Card "${cardData.word}" added. Remember to save the set.`;
            provideFeedback(cardCreationFeedback, feedbackMessage, "success");

            DOM.renderCardPreviews(createdCardsListDiv, newCurrentCards, noCardsInSetMessage);
            resetCardCreationForm();

            const hasEnoughCardsForFlashcards = newCurrentCards.length > 0;
            const hasEnoughCardsForMemory = newCurrentCards.length >= 2;
            DOM.disableStudyAndGameTabs(!hasEnoughCardsForFlashcards, flashcardTabButton, memoryGameTabButton);
            if (memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;

        } catch (e) {
            provideFeedback(cardCreationFeedback, `Error: ${e.message || 'An unknown error occurred.'}`, "error");
        } finally {
            // Ensure the button is always re-enabled
            if(addOrUpdateCardButton) {
                addOrUpdateCardButton.disabled = false;
                addOrUpdateCardButton.textContent = editingCardId ? "Update Card" : "Add Card to Set";
            }
        }
    }
    function resetCardCreationForm() {
        setState({ editingCardId: null }); // State change is now managed

        const { editingCardId, currentCards } = getState(); // Get state for UI updates
        const formElements = {
            editingCardIdInput, wordInput, imageInput, currentImagePreview,
            currentImageFilename, clearImageButton, audioInput, currentAudioFilename,
            clearAudioButton, audioSourceFileRadio, addOrUpdateCardButton, cardCreationFeedback
        };
        DOM.resetCardCreationForm(formElements); // Call the new UI helper

        // Orchestration calls remain in the main script
        DOM.updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, editingCardId, currentCards); // Ensure correct audio group is shown
        resetTTSControlsToSetDefault(); // Reset TTS controls to the set's default settings
        provideFeedback(cardCreationFeedback, "", "info"); // Clear feedback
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

        const { editingCardId, currentCards } = getState();
        if (editingCardId) {
            const newCards = [...currentCards];
            const cardToEdit = newCards.find(c => c.id === editingCardId);
            if (cardToEdit) {
                cardToEdit.imageDataUrl = null; // Mark for removal on update
                setState({ currentCards: newCards });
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

        const { editingCardId, currentCards } = getState();
        if (editingCardId) {
            const newCards = [...currentCards];
            const cardToEdit = newCards.find(c => c.id === editingCardId);
            if (cardToEdit) {
                cardToEdit.audioDataUrl = null;
                cardToEdit.audioType = cardToEdit.ttsText ? 'tts' : 'none'; // Revert to TTS if it was primary, else none
                setState({ currentCards: newCards });
            }
            if (audioSourceFileRadio) audioSourceFileRadio.checked = true; // Default to file input after clearing
            DOM.updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, editingCardId, currentCards);
            provideFeedback(cardCreationFeedback, "Audio cleared from card. Click 'Update Card' to save this change.", "info");
        } else {
            // For a new card, just clear the selection and UI
            if (audioSourceFileRadio) audioSourceFileRadio.checked = true;
            DOM.updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, editingCardId, currentCards);
            provideFeedback(cardCreationFeedback, "Audio file selection cleared.", "info");
        }
    }

    
    function handleEditCardFromList(event) {
        const button = event.target.closest('.edit-card-btn');
        const { activeSetName, currentCards } = getState(); // Get state from manager
        if (!button || !activeSetName) return;

        const cardIdToEdit = button.dataset.id;
        const cardToEdit = currentCards.find(c => c.id === cardIdToEdit);

        if (!cardToEdit) {
            provideFeedback(cardCreationFeedback, "Could not find card to edit.", "error");
            return;
        }

        setState({ editingCardId: cardIdToEdit });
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
        const { editingCardId: updatedEditingCardId } = getState(); // Re-fetch for UI update
        DOM.updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, updatedEditingCardId, currentCards);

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

        const { currentCards, editingCardId } = getState(); // Get state from manager
        const cardIdToDelete = button.dataset.id;
        const cardToDelete = currentCards.find(card => card.id === cardIdToDelete);

        if (cardToDelete) {
            const cardWord = cardToDelete.word;
            if (confirm(`Are you sure you want to delete the card "${cardWord}"?`)) {
                const newCurrentCards = deleteCardFromList(cardIdToDelete, currentCards);
                setState({ currentCards: newCurrentCards });

                if (editingCardId === cardIdToDelete) {
                    resetCardCreationForm();
                }
                DOM.renderCardPreviews(createdCardsListDiv, newCurrentCards, noCardsInSetMessage);
                if (cardCreationFeedback) provideFeedback(cardCreationFeedback, `Card "${cardWord}" deleted. Remember to save the set.`, "info");

                const hasEnoughCardsForFlashcards = newCurrentCards.length > 0;
                const hasEnoughCardsForMemory = newCurrentCards.length >= 2;
                DOM.disableStudyAndGameTabs(!hasEnoughCardsForFlashcards, flashcardTabButton, memoryGameTabButton);
                if(memoryGameTabButton) memoryGameTabButton.disabled = !hasEnoughCardsForMemory;
            }
        }
    }

    

    

    // --- Unified Audio Playback Function ---
    async function playCardAudio(cardData, onEndCallback, onErrorCallback) {
        if (isSpeaking) {
            console.log("Audio is already playing.");
            if (onErrorCallback) onErrorCallback("Audio is already playing.");
            return;
        }

        const ttsToUse = cardData.ttsParams || currentTtsConfig || DEFAULT_TTS_CONFIG;
        
        if (cardData.audioType === 'file' && cardData.audioDataUrl) {
            isSpeaking = true; // Managed by this branch
            const audioElement = new Audio(cardData.audioDataUrl);
            audioElement.onended = () => { isSpeaking = false; if (onEndCallback) onEndCallback(); };
            audioElement.onerror = (e) => {
                isSpeaking = false; console.error("Error playing uploaded audio:", e);
                if (onErrorCallback) onErrorCallback("Error playing uploaded audio.");
            };
            try {
                await audioElement.play();
            } catch (e) {
                isSpeaking = false; console.error("Error initiating uploaded audio play:", e);
                if (onErrorCallback) onErrorCallback("Error initiating uploaded audio play.");
            }
        } else if (cardData.audioType === 'tts' && cardData.ttsText && window.speechSynthesis) {
            speakTextWithBrowserAPI(cardData.ttsText, ttsToUse, onEndCallback, onErrorCallback);
        } else {
            if (cardData.audioType === 'tts' && cardData.ttsText && onErrorCallback) onErrorCallback("No TTS available in this browser.");
            else if (onEndCallback) onEndCallback(); // No audio to play, or audioType is 'none'
        }
    }

    // --- Browser TTS API Integration Functions ---
    function populateBrowserVoiceList() {
        if (!synth) {
            if (ttsFeedback) provideFeedback(ttsFeedback, "Browser TTS not supported.", "warning");
            if (audioSourceTTSRadio) audioSourceTTSRadio.disabled = true;
            return;
        }

        const setVoices = () => {
            try {
                browserVoices = synth.getVoices().sort((a, b) => a.name.localeCompare(b.name));
                const voiceNameToPreserve = ttsVoiceSelect.value || currentTtsConfig.voiceName;
                ttsVoiceSelect.innerHTML = '';

                if (browserVoices.length === 0) {
                    ttsVoiceSelect.innerHTML = '<option value="">No browser voices found</option>';
                    if (previewTTSButton) previewTTSButton.disabled = true;
                    if (audioSourceTTSRadio) audioSourceTTSRadio.disabled = true;
                    return;
                }

                audioSourceTTSRadio.disabled = false;
                if (previewTTSButton) previewTTSButton.disabled = false;

                browserVoices.forEach(voice => {
                    const option = document.createElement('option');
                    option.textContent = `${voice.name} (${voice.lang})`;
                    option.value = voice.name;
                    option.setAttribute('data-lang', voice.lang);
                    ttsVoiceSelect.appendChild(option);
                });

                if (voiceNameToPreserve && browserVoices.some(v => v.name === voiceNameToPreserve)) {
                    ttsVoiceSelect.value = voiceNameToPreserve;
                } else if (currentTtsConfig.voiceName && browserVoices.some(v => v.name === currentTtsConfig.voiceName)) {
                    ttsVoiceSelect.value = currentTtsConfig.voiceName;
                } else if (browserVoices.length > 0) {
                    ttsVoiceSelect.selectedIndex = 0;
                }
                currentTtsConfig.voiceName = ttsVoiceSelect.value || null;
            } catch (e) {
                console.error("Error populating voice list:", e);
                if (ttsFeedback) provideFeedback(ttsFeedback, "Could not load voice list.", "error");
                if (audioSourceTTSRadio) audioSourceTTSRadio.disabled = true;
            }
        };

        setVoices();
        if (synth.onvoiceschanged !== undefined) {
            synth.onvoiceschanged = setVoices;
        }
    }

    function speakTextWithBrowserAPI(text, ttsParams, onEndCallback, onErrorCallback) {
        if (!synth || !text) {
            if (onErrorCallback) onErrorCallback("Browser TTS not available or no text provided.");
            return;
        }
        if (synth.speaking) {
            synth.cancel();
        }

        setTimeout(() => {
            isSpeaking = true;
            const utterThis = new SpeechSynthesisUtterance(text);

            utterThis.onend = () => {
                isSpeaking = false;
                if (onEndCallback) onEndCallback();
            };

            utterThis.onerror = (event) => {
                isSpeaking = false;
                console.error("SpeechSynthesisUtterance.onerror", event);
                if (onErrorCallback) onErrorCallback(event.error || "Unknown TTS error");
            };

            const selectedVoice = browserVoices.find(v => v.name === ttsParams.voiceName);
            if (selectedVoice) {
                utterThis.voice = selectedVoice;
            }

            utterThis.pitch = ttsParams.pitch || 1;
            utterThis.rate = ttsParams.rate || 1;

            synth.speak(utterThis);
        }, 100);
    }

    function handlePreviewTTS() {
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

        const params = {
            voiceName: ttsVoiceSelect.value,
            rate: parseFloat(ttsRateInput.value),
            pitch: parseFloat(ttsPitchInput.value)
        };

        speakTextWithBrowserAPI(textToSpeak, params,
            () => { // onEndCallback
                provideFeedback(ttsFeedback, "Browser TTS Preview finished.", "info");
                previewTTSButton.disabled = false;
                previewTTSButton.textContent = originalButtonText;
            },
            (err) => { // onErrorCallback
                provideFeedback(ttsFeedback, `Browser TTS Preview error: ${err}`, "error");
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
            playCardAudio(cardData,
                () => console.log(`Audio for "${cardData.word}" (${cardFaceType}) finished.`),
                (err) => {
                    console.error(`Audio error for "${cardData.word}" (${cardFaceType}): ${err}`);
                    // Optionally provide user feedback here if needed
                    // provideFeedback(someFeedbackElement, `Could not play audio: ${err}`, "error");
                }
            );
        });
        return button;
    }
    // --- Flashcard Mode ---
    // Helper function to determine the description of the visible side of a flashcard
    function getFlashcardVisibleSideDescription(isFlipped, studyMode, isReversed) {
        let frontContentDesc = "content"; // What's on the "natural" front if not reversed
        let backContentDesc = "content";  // What's on the "natural" back if not reversed

        switch (studyMode) {
            case 'image_text_audio':
                frontContentDesc = "image"; backContentDesc = "text";
                break;
            case 'image_audio':
                frontContentDesc = "image"; backContentDesc = "audio";
                break;
            case 'audio_text':
                frontContentDesc = "audio"; backContentDesc = "text";
                break;
            case 'audio_only':
                // For audio_only, both sides are audio; the distinction might not be meaningful for ARIA label.
                return "audio"; // Simplified for audio-only mode
        }

        if (isReversed) { // The "natural back" (e.g., text) is shown first
            return isFlipped ? frontContentDesc : backContentDesc;
        } else { // The "natural front" (e.g., image) is shown first
            return isFlipped ? backContentDesc : frontContentDesc;
        }
    }

    // Helper function to update ARIA label for a flashcard
    function updateFlashcardAriaLabel(cardElement, cardData, isFlipped, studyMode, isReversed) {
        const visibleSideDescription = getFlashcardVisibleSideDescription(isFlipped, studyMode, isReversed);
        cardElement.setAttribute('aria-label', `Flashcard for ${cardData.word}. Showing ${visibleSideDescription}. Press space or enter to flip.`);
    }

    let flashcardDeck = [];

    function renderFlashcardView() {
        if (!flashcardContainer || !flipAllButton || !shuffleDeckButton) return;
        const { activeSetName, currentCards } = getState(); // Get state from manager

        flashcardContainer.innerHTML = "";
        if(studyModeSelect) studyModeSelect.disabled = (currentCards.length === 0);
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
        const { currentSetCustomColors, flashcardReversed } = getState(); // Get state from manager
        const currentStudyMode = studyModeSelect ? studyModeSelect.value : 'image_text_audio';
        const outerContainer = document.createElement('div');
        outerContainer.className = 'flashcard-outer-container';

        const card = document.createElement('div');
        card.className = 'flashcard';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-roledescription', 'flashcard');
        card.dataset.cardId = cardData.id; // For easier data retrieval

        // Apply custom colors if they exist for the current set
        if (currentSetCustomColors) {
            if (currentSetCustomColors.front) {
                card.style.setProperty('--card-front-bg-override', currentSetCustomColors.front);
            }
            if (currentSetCustomColors.back) {
                card.style.setProperty('--card-back-bg-override', currentSetCustomColors.back);
            }
        }

        const visualFrontFace = document.createElement('div');
        visualFrontFace.className = 'flashcard-front';

        const visualBackFace = document.createElement('div');
        visualBackFace.className = 'flashcard-back';

        // --- Create all potential content elements ---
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
        
        // --- Determine what goes on front and back based on studyMode and flashcardReversed ---
        let frontElements = [], backElements = [];

        // Determine primary and secondary content based on flashcardReversed
        let primaryContent = { image: imageContainer, text: wordDisplay, audio: playButtonForImageSide }; // Assuming audio on image side is primary
        let secondaryContent = { image: imageContainer, text: wordDisplay, audio: playButtonForWordSide }; // Assuming audio on word side is secondary

        if (flashcardReversed) { // Word/Text is "front-facing"
            primaryContent = { image: imageContainer, text: wordDisplay, audio: playButtonForWordSide };
            secondaryContent = { image: imageContainer, text: wordDisplay, audio: playButtonForImageSide };

            switch (currentStudyMode) {
                case 'image_text_audio': // Text (+Audio) front, Image (+Audio) back
                    frontElements.push(primaryContent.text);
                    if (primaryContent.audio) frontElements.push(primaryContent.audio);
                    backElements.push(secondaryContent.image);
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio);
                    break;
                case 'image_audio': // Audio (from text side) front, Image (+Audio) back
                    if (primaryContent.audio) frontElements.push(primaryContent.audio); else frontElements.push(document.createTextNode("Audio"));
                    backElements.push(secondaryContent.image);
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio);
                    break;
                case 'audio_text': // Text (+Audio) front, Audio (from image side) back
                    frontElements.push(primaryContent.text);
                    if (primaryContent.audio) frontElements.push(primaryContent.audio);
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio); else backElements.push(document.createTextNode("Audio"));
                    break;
                case 'audio_only': // Audio (from text side) front, Audio (from image side) back
                    if (primaryContent.audio) frontElements.push(primaryContent.audio); else frontElements.push(document.createTextNode("Audio"));
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio); else backElements.push(document.createTextNode("Audio"));
                    break;
            }
        } else { // Image is "front-facing"
            switch (currentStudyMode) {
                case 'image_text_audio': // Image (+Audio) front, Text (+Audio) back
                    frontElements.push(primaryContent.image);
                    if (primaryContent.audio) frontElements.push(primaryContent.audio);
                    backElements.push(secondaryContent.text);
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio);
                    break;
                case 'image_audio': // Image (+Audio) front, Audio (from text side) back
                    frontElements.push(primaryContent.image);
                    if (primaryContent.audio) frontElements.push(primaryContent.audio);
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio); else backElements.push(document.createTextNode("Audio"));
                    break;
                case 'audio_text': // Audio (from image side) front, Text (+Audio) back
                    if (primaryContent.audio) frontElements.push(primaryContent.audio); else frontElements.push(document.createTextNode("Audio"));
                    backElements.push(secondaryContent.text);
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio);
                    break;
                case 'audio_only': // Audio (from image side) front, Audio (from text side) back
                    if (primaryContent.audio) frontElements.push(primaryContent.audio); else frontElements.push(document.createTextNode("Audio"));
                    if (secondaryContent.audio) backElements.push(secondaryContent.audio); else backElements.push(document.createTextNode("Audio"));
                    break;
            }
        }
        updateFlashcardAriaLabel(card, cardData, false, currentStudyMode, flashcardReversed); // Set initial ARIA label

        frontElements.forEach(el => visualFrontFace.appendChild(el));
        backElements.forEach(el => visualBackFace.appendChild(el));
        card.appendChild(visualFrontFace);
        card.appendChild(visualBackFace);

        const flipCard = () => {
            card.classList.toggle('is-flipped');
            const isFlipped = card.classList.contains('is-flipped');
            updateFlashcardAriaLabel(card, cardData, isFlipped, currentStudyMode, flashcardReversed);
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
        const currentStudyMode = studyModeSelect ? studyModeSelect.value : 'image_text_audio';

        flashcards.forEach(cardElement => {
            const cardId = cardElement.dataset.cardId;
            const cardData = flashcardDeck.find(c => c.id === cardId);

            if (cardData) {
                cardElement.classList.toggle('is-flipped');
                const isFlipped = cardElement.classList.contains('is-flipped');
                updateFlashcardAriaLabel(cardElement, cardData, isFlipped, currentStudyMode, flashcardReversed);
            } else {
                cardElement.classList.toggle('is-flipped'); // Fallback if data not found
            }
        });
    }

    function shuffleAndRenderFlashcards() {
        flashcardDeck = shuffleArray([...currentCards]);
        _renderFlashcardDeck();
    }

    function toggleReverseFlashcards() {
        if(reverseFlashcardsToggle) {
            setState({ flashcardReversed: reverseFlashcardsToggle.checked });
        }
        renderFlashcardView();
    }


    // --- Memory Game Mode ---
    let memoryGameCardsArray = [];

    function startNewMemoryGame() {
        if(!memoryGameContainer || !newMemoryGameButton || !memoryGameFeedback || !memoryGameDifficultySelect) return;
        const { activeSetName, currentCards } = getState(); // Get state from manager

        memoryGameContainer.innerHTML = "";
        displayInstructions('memoryGame');
        provideFeedback(memoryGameFeedback, "", "info");

        if (!activeSetName || currentCards.length < 2) {
            if(memoryGameEmptyMessage) memoryGameContainer.appendChild(memoryGameEmptyMessage);
            if(newMemoryGameButton) newMemoryGameButton.textContent = "New Game / Shuffle";
            if(newMemoryGameButton) newMemoryGameButton.disabled = true;
            if(memoryGameDifficultySelect) memoryGameDifficultySelect.disabled = true;
            if (revealMemoryCardsButton) {
                revealMemoryCardsButton.disabled = true;
            }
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
            if (revealMemoryCardsButton) {
                revealMemoryCardsButton.disabled = true;
            }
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

        memoryCardsRevealed = false; // Reset reveal state for new game
        renderMemoryGameView();
        if (revealMemoryCardsButton) { // Enable reveal button once game is set up
            revealMemoryCardsButton.disabled = (memoryGameCardsArray.length === 0);
        }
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
        const { currentSetCustomColors } = getState(); // Get state from manager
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
        
        // Apply custom colors if they exist for the current set
        if (currentSetCustomColors) {
            if (currentSetCustomColors.front) {
                card.style.setProperty('--card-front-bg-override', currentSetCustomColors.front);
            }
            if (currentSetCustomColors.back) {
                card.style.setProperty('--card-back-bg-override', currentSetCustomColors.back);
            }
        }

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

        // Word label is NOT shown in memory game card faces as per new requirement
        // const wordLabel = document.createElement('span');
        // wordLabel.className = 'word-label';
        // wordLabel.textContent = cardData.word;
        // bottomContent.appendChild(wordLabel);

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
        // Prevent individual card flips if all cards are globally revealed
        if (memoryCardsRevealed) return;

        const cardData = memoryGameCardsArray.find(c => c.uniqueGameId === clickedCard.dataset.uniqueGameId);
        if (memoryGameState.lockBoard || clickedCard.classList.contains('matched') || clickedCard === memoryGameState.firstCardFlipped || !cardData) return;


        clickedCard.classList.add('is-flipped');
        // Since word is hidden, use a generic label or one based on image alt if available
        clickedCard.setAttribute('aria-label', `Memory card (ID: ${cardData.matchId}). Face up.`);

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
        
        first.setAttribute('aria-label', `Memory card (ID: ${first.dataset.matchId}). Matched.`);
        second.setAttribute('aria-label', `Memory card (ID: ${second.dataset.matchId}). Matched.`);
        first.setAttribute('tabindex', '-1');
        second.setAttribute('tabindex', '-1');

        const { currentCards } = getState(); // Get state from manager
        const cardDataForAudio = currentCards.find(c => c.id === first.dataset.matchId);
        if (cardDataForAudio && cardDataForAudio.audioType !== 'none') {
            setTimeout(() => {
                playCardAudio(cardDataForAudio,
                    () => console.log(`Match audio for "${cardDataForAudio.word}" finished.`),
                    (err) => {
                        console.error(`Match audio error for "${cardDataForAudio.word}": ${err}`);
                        // Optionally provide user feedback here
                        // provideFeedback(memoryGameFeedback, `Could not play match audio: ${err}`, "error");
                    }
                );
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
                first.setAttribute('aria-label', `Memory card, face down. (ID: ${first.dataset.matchId}). Double-tap or press space/enter to flip.`);
            }
            if (second) {
                second.classList.remove('is-flipped');
                second.setAttribute('aria-label', `Memory card, face down. (ID: ${second.dataset.matchId}). Double-tap or press space/enter to flip.`);
            }
            resetMemoryGameBoardTurnState();
        }, CONFIG.MEMORY_UNFLIP_DELAY_MS);
    }

    function handleRevealMemoryCards() {
        if (memoryGameCardsArray.length === 0 || !memoryGameContainer) {
            provideFeedback(memoryGameFeedback, "Cannot reveal cards now or no game active.", "warning");
            return;
        }

        const memoryCards = memoryGameContainer.querySelectorAll('.memory-card');

        if (!memoryCardsRevealed) { // If cards are hidden, reveal them
            // Prevent revealing if a normal game turn is in progress (firstCardFlipped is set)
            if (memoryGameState.firstCardFlipped && !memoryGameState.secondCardFlipped) {
                provideFeedback(memoryGameFeedback, "Finish your current turn before revealing all cards.", "info");
                return;
            }

            memoryCardsRevealed = true;
            memoryGameState.lockBoard = true; // Lock board from normal play while revealed

            if (revealMemoryCardsButton) revealMemoryCardsButton.textContent = "Hide All Cards";
            if (newMemoryGameButton) newMemoryGameButton.disabled = true;

            memoryCards.forEach(card => {
                if (!card.classList.contains('matched')) {
                    card.classList.add('is-flipped');
                    const cardData = memoryGameCardsArray.find(c => c.uniqueGameId === card.dataset.uniqueGameId);
                    if (cardData) {
                        card.setAttribute('aria-label', `Memory card (ID: ${cardData.matchId}). Revealed.`);
                    }
                }
            });
            provideFeedback(memoryGameFeedback, "All non-matched cards revealed. Click 'Hide All Cards' to resume.", "info");

        } else { // If cards are revealed, hide them
            memoryCardsRevealed = false;
            memoryGameState.lockBoard = false; // Unlock board for normal play

            if (revealMemoryCardsButton) revealMemoryCardsButton.textContent = "Reveal All Cards";
            if (newMemoryGameButton) newMemoryGameButton.disabled = false;

            memoryCards.forEach(card => {
                if (!card.classList.contains('matched')) {
                    card.classList.remove('is-flipped');
                    const cardData = memoryGameCardsArray.find(c => c.uniqueGameId === card.dataset.uniqueGameId);
                     if (cardData) {
                        card.setAttribute('aria-label', `Memory card, face down. (ID: ${cardData.matchId}). Double-tap or press space/enter to flip.`);
                    }
                }
            });
            provideFeedback(memoryGameFeedback, "Cards hidden. Resume playing!", "info");
        }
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
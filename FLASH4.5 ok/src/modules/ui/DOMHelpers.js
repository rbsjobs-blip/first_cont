// src/modules/ui/DOMHelpers.js

import { observeLazyImages } from './ImageLazyLoader.js';



/**
 * Applies the default color values from CSS variables to the color input fields.
 * @param {HTMLInputElement} cardFrontColorInput
 * @param {HTMLInputElement} cardBackColorInput
 */
export function applyDefaultCardColors(cardFrontColorInput, cardBackColorInput) {
    const defaultFront = getComputedStyle(document.documentElement).getPropertyValue('--card-front-bg-default').trim();
    const defaultBack = getComputedStyle(document.documentElement).getPropertyValue('--card-back-bg-default').trim();
    if (cardFrontColorInput) cardFrontColorInput.value = defaultFront;
    if (cardBackColorInput) cardBackColorInput.value = defaultBack;
}

/**
 * Shows or hides the file input or TTS controls based on the selected audio source.
 * @param {HTMLInputElement} audioSourceFileRadio
 * @param {HTMLElement} fileAudioGroup
 * @param {HTMLElement} ttsAudioGroup
 * @param {HTMLButtonElement} clearAudioButton
 * @param {HTMLInputElement} audioInput
 * @param {string | null} editingCardId
 * @param {object[]} currentCards
 */
export function updateAudioOptionVisibility(audioSourceFileRadio, fileAudioGroup, ttsAudioGroup, clearAudioButton, audioInput, editingCardId, currentCards) {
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

/**
 * Enables or disables the study and game tabs.
 * @param {boolean} isDisabled
 * @param {HTMLButtonElement} flashcardTabButton
 * @param {HTMLButtonElement} memoryGameTabButton
 */
export function disableStudyAndGameTabs(isDisabled, flashcardTabButton, memoryGameTabButton) {
    if (flashcardTabButton) {
        flashcardTabButton.disabled = isDisabled;
        flashcardTabButton.setAttribute('aria-disabled', String(isDisabled));
    }
    if (memoryGameTabButton) {
        memoryGameTabButton.disabled = isDisabled;
        memoryGameTabButton.setAttribute('aria-disabled', String(isDisabled));
    }
}

/**
 * Updates the enabled/disabled state of the main set action buttons.
 * @param {boolean} isSetActive
 * @param {HTMLButtonElement} saveSetButton
 * @param {HTMLButtonElement} deleteSetButton
 * @param {HTMLButtonElement} exportSetButton
 * @param {HTMLButtonElement} renameSetButton
 */
export function updateSetActionButtonsState(isSetActive, saveSetButton, deleteSetButton, exportSetButton, renameSetButton) {
    if (saveSetButton) saveSetButton.disabled = !isSetActive;
    if (deleteSetButton) deleteSetButton.disabled = !isSetActive;
    if (exportSetButton) exportSetButton.disabled = !isSetActive;
    if (renameSetButton) renameSetButton.disabled = !isSetActive;
}

export function displayActiveSetName(activeSetName, currentSetNameDisplay, activeSetDisplayElements, exportSetButton, renameSetButton) {
    const nameToShow = activeSetName || "No Set Loaded";
    if (currentSetNameDisplay) currentSetNameDisplay.textContent = nameToShow;
    activeSetDisplayElements.forEach(el => el.textContent = activeSetName ? `: ${nameToShow}` : "");
    if (exportSetButton) exportSetButton.disabled = !activeSetName;
    if (renameSetButton) renameSetButton.disabled = !activeSetName;
}


/**
 * A simple helper to get an element by its ID.
 * @param {string} id The ID of the element to find.
 * @returns {HTMLElement | null}
 */
export function getElement(id) {
    return document.getElementById(id);
}

/**
 * A simple helper to get elements by a selector.
 * @param {string} selector The CSS selector to use.
 * @returns {NodeListOf<HTMLElement>}
 */
export function getElements(selector) {
    return document.querySelectorAll(selector);
}

/**
 * Creates an element with optional class name and text content.
 * @param {string} tag The HTML tag for the element.
 * @param {string} [className] The class name to apply.
 * @param {string} [textContent] The text content for the element.
 * @returns {HTMLElement}
 */
export function createElement(tag, className, textContent) {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    if (textContent) {
        element.textContent = textContent;
    }
    return element;
}

/**
 * Hides an element by setting its display style to 'none'.
 * @param {HTMLElement} element The element to hide.
 */
export function hideElement(element) {
    if (element) {
        element.style.display = 'none';
    }
}

/**
 * Shows an element by setting its display style to its default (or a specified value).
 * @param {HTMLElement} element The element to show.
 * @param {string} [displayValue='block'] The display value to set.
 */
export function showElement(element, displayValue = 'block') {
    if (element) {
        element.style.display = displayValue;
    }
}

/**
 * Renders the list of card previews in the creator tab.
 * @param {HTMLElement} container The div element to render the cards into.
 * @param {HTMLElement} noCardsMessage The element to show when there are no cards.
 * @param {Array<object>} cards The array of card objects to render.
 */
export function renderCardPreviews(container, cards, noCardsMessage) {
    if (!container) return;
    
    // Use a DocumentFragment for performance optimization
    const fragment = document.createDocumentFragment();
    container.innerHTML = ""; // Clear previous content

    if (cards.length === 0) {
        if (noCardsMessage) {
            noCardsMessage.style.display = 'block';
        }
    } else {
        if (noCardsMessage) {
            noCardsMessage.style.display = 'none';
        }
        cards.forEach((card, index) => {
            const preview = createElement('div', 'card-preview');

            const img = createElement('img');
            // Prepare for lazy loading
            img.classList.add('lazy-load');
            img.dataset.src = card.imageDataUrl || 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2250%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2250%22%20fill%3D%22%23e9e9e9%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2210px%22%20fill%3D%22%23aaa%22%3ENo%20Img%3C%2Ftext%3E%3C%2Fsvg%3E';
            img.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2250%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2250%22%20fill%3D%22%23f0f0f0%22%2F%3E%3C%2Fsvg%3E'; // Placeholder
            img.alt = card.imageDataUrl ? `Preview for ${card.word}` : 'No image available';
            img.onerror = function() {
                this.src='data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8px" fill="%23666"%3EError%3C/text%3E%3C/svg%3E';
                this.alt='Image load error';
            };
            preview.appendChild(img);

            const cardInfo = createElement('div', 'card-info');

            const wordSpan = createElement('span', 'word', `${index + 1}. ${card.word}`);
            cardInfo.appendChild(wordSpan);

            const audioTypeText = `Audio: ${card.audioType === 'tts' ? 'Text-to-Speech' : (card.audioDataUrl ? 'Uploaded File' : 'None')}`;
            const audioTypeSpan = createElement('span', 'audio-type', audioTypeText);
            cardInfo.appendChild(audioTypeSpan);

            preview.appendChild(cardInfo);

            if (card.audioType !== 'none') {
                const audioIndicator = createElement('span', 'audio-indicator', '🔊');
                audioIndicator.setAttribute('aria-label', 'Has audio');
                preview.appendChild(audioIndicator);
            }

            const cardActionsDiv = createElement('div', 'card-actions');

            const editBtn = createElement('button', 'edit-card-btn');
            editBtn.dataset.id = card.id;
            editBtn.title = `Edit card: ${card.word}`;
            editBtn.setAttribute('aria-label', `Edit card: ${card.word}`);
            editBtn.innerHTML = '✏️ <span class="visually-hidden">Edit</span>';
            cardActionsDiv.appendChild(editBtn);

            const deleteBtn = createElement('button', 'delete-card-btn');
            deleteBtn.dataset.id = card.id;
            deleteBtn.title = `Delete card: ${card.word}`;
            deleteBtn.setAttribute('aria-label', `Delete card: ${card.word}`);
            deleteBtn.innerHTML = '🗑️ <span class="visually-hidden">Delete</span>';
            cardActionsDiv.appendChild(deleteBtn);

            preview.appendChild(cardActionsDiv);
            fragment.appendChild(preview);
        });
    }
    
    container.appendChild(fragment);
    observeLazyImages(container); // Tell the lazy loader to observe the new images
}

/**
 * Resets the card creation form to its default state.
 * @param {object} elements - An object containing all the DOM elements for the form.
 */
export function resetCardCreationForm(elements) {
    const {
        editingCardIdInput,
        wordInput,
        imageInput,
        currentImagePreview,
        currentImageFilename,
        clearImageButton,
        audioInput,
        currentAudioFilename,
        clearAudioButton,
        audioSourceFileRadio,
        addOrUpdateCardButton,
        cardCreationFeedback
    } = elements;

    if (editingCardIdInput) editingCardIdInput.value = "";
    if (wordInput) wordInput.value = "";
    if (imageInput) imageInput.value = "";
    if (currentImagePreview) {
        currentImagePreview.style.display = 'none';
        currentImagePreview.src = "";
        currentImagePreview.alt = "";
    }
    if (currentImageFilename) currentImageFilename.textContent = "";
    if (clearImageButton) clearImageButton.style.display = 'none';

    if (audioInput) audioInput.value = "";
    if (currentAudioFilename) currentAudioFilename.textContent = "";
    if (clearAudioButton) clearAudioButton.style.display = 'none';

    if (audioSourceFileRadio) audioSourceFileRadio.checked = true;

    if(addOrUpdateCardButton) {
        addOrUpdateCardButton.textContent = "Add Card to Set";
        addOrUpdateCardButton.disabled = false;
    }
    // The provideFeedback call will be handled in the main script
    if(cardCreationFeedback) {
         cardCreationFeedback.textContent = "";
         cardCreationFeedback.style.display = 'none';
    }
}

/**
 * Sets the text content and visibility of an instructions element.
 * @param {HTMLElement} element The instruction display element.
 * @param {string} instructions The text to display.
 */
export function setInstructions(element, instructions) {
    if (element) {
        if (instructions) {
            element.textContent = instructions;
            element.style.display = 'block';
        } else {
            element.textContent = '';
            element.style.display = 'none';
        }
    }
}
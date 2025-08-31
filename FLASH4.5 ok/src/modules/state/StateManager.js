// src/modules/state/StateManager.js

const state = {
    cardSets: {},
    activeSetName: null,
    currentCards: [],
    currentInstructions: "",
    currentTtsConfig: {},
    editingCardId: null,
    currentSetCustomColors: null,
    flashcardReversed: false,
};

export function getState() {
    // Return a copy to prevent direct mutation
    return { ...state };
}

export function setState(newState) {
    Object.assign(state, newState);
}

// We can add more specific setters/getters later if needed

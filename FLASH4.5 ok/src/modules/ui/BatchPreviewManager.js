// src/modules/ui/BatchPreviewManager.js
import * as DOM from './DOMHelpers.js';
import { sanitizeFilenameForWord } from '../../utils/helpers.js';

let fileListCache = [];
let onConfirmCallback = null;

const modal = DOM.getElement('batchPreviewModal');
const grid = DOM.getElement('batchPreviewGrid');
const confirmBtn = DOM.getElement('confirmBatchAddButton');
const cancelBtn = DOM.getElement('cancelBatchAddButton');

function renderPreviewGrid() {
    if (!grid) return;
    grid.innerHTML = '';
    const fragment = document.createDocumentFragment();

    fileListCache.forEach((file, index) => {
        const item = DOM.createElement('div', 'batch-preview-item');
        item.dataset.index = index;

        const img = DOM.createElement('img');
        img.src = URL.createObjectURL(file);
        img.onload = () => URL.revokeObjectURL(img.src); // Free memory

        const input = DOM.createElement('input', 'batch-preview-word-input');
        input.type = 'text';
        input.value = sanitizeFilenameForWord(file.name);

        item.appendChild(img);
        item.appendChild(input);
        fragment.appendChild(item);
    });

    grid.appendChild(fragment);
}

function handleConfirm() {
    const items = grid.querySelectorAll('.batch-preview-item');
    const updatedFiles = Array.from(items).map(item => {
        const index = parseInt(item.dataset.index, 10);
        const file = fileListCache[index];
        const word = item.querySelector('input').value;
        return { file, word };
    });

    if (onConfirmCallback) {
        onConfirmCallback(updatedFiles);
    }
    hide();
}

function hide() {
    if (modal) modal.classList.add('hidden');
    fileListCache = [];
    onConfirmCallback = null;
}

export function show(files, onConfirm) {
    if (!modal || files.length === 0) return;
    
    fileListCache = Array.from(files);
    onConfirmCallback = onConfirm;
    
    renderPreviewGrid();
    modal.classList.remove('hidden');
}

export function initializeBatchPreview() {
    if (confirmBtn) confirmBtn.addEventListener('click', handleConfirm);
    if (cancelBtn) cancelBtn.addEventListener('click', hide);
}

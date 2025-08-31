// src/components/Activity6_ParagraphFill.jsx
import React, { useState } from 'react';
import { activity6Data } from '../data/activity6Data';

const Activity6_ParagraphFill = () => {
  const [wordBank, setWordBank] = useState(activity6Data.wordBank);
  const [placedWords, setPlacedWords] = useState({});
  const [draggedItem, setDraggedItem] = useState(null);
  const [results, setResults] = useState(null);

  const handleDragStart = (e, word, source, blankId = null) => {
    setDraggedItem({ word, source, blankId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDropOnBlank = (e, targetBlankId) => {
    e.preventDefault();
    if (!draggedItem) return;

    const { word, source, blankId: sourceBlankId } = draggedItem;
    if (sourceBlankId === targetBlankId) return;

    const newPlacedWords = { ...placedWords };
    const wordInTarget = newPlacedWords[targetBlankId];
    let newWordBank = [...wordBank];

    newPlacedWords[targetBlankId] = word;

    if (source === 'bank') {
      newWordBank = newWordBank.filter(w => w !== word);
    } else {
      newPlacedWords[sourceBlankId] = null;
    }

    if (wordInTarget) {
      newWordBank.push(wordInTarget);
    }

    setPlacedWords(newPlacedWords);
    setWordBank(newWordBank);
    setDraggedItem(null);
    setResults(null);
  };

  const handleDropOnBank = (e) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.source === 'bank') return;
    
    const { word, blankId } = draggedItem;
    const newPlacedWords = { ...placedWords, [blankId]: null };
    const newWordBank = [...wordBank, word];

    setPlacedWords(newPlacedWords);
    setWordBank(newWordBank);
    setDraggedItem(null);
    setResults(null);
  };

  const handleCheckAnswers = () => {
    const newResults = {};
    Object.keys(activity6Data.correctAnswers).forEach(key => {
      newResults[key] = placedWords[key] === activity6Data.correctAnswers[key];
    });
    setResults(newResults);
  };

  const renderParagraph = () => {
    const parts = activity6Data.paragraph.split(/(\[\d\])/g);
    return parts.map((part, index) => {
      if (!/\[\d\]/.test(part)) return part;
      
      const blankId = part.replace(/[[]]/g, '');
      const word = placedWords[blankId];
      const result = results ? results[blankId] : null;
      
      let borderColor = 'border-gray-400';
      if (result === true) borderColor = 'border-green-500';
      if (result === false) borderColor = 'border-red-500';
      
      return (
        <span
          key={index}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDropOnBlank(e, blankId)}
          className={`inline-block border-b-2 px-2 mx-1 text-center min-w-[120px] align-middle transition-colors ${word ? 'bg-blue-100' : 'border-dashed'} ${borderColor}`}
        >
          {word ? (
            <span draggable onDragStart={(e) => handleDragStart(e, word, 'blank', blankId)} className="cursor-grab active:cursor-grabbing font-semibold text-blue-700">
              {word}
            </span>
          ) : ( <span className="text-gray-400 text-sm">drop here</span> )}
        </span>
      );
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Paragraph Completion</h2>
      <p className="text-gray-600 mb-6">Drag the words from the word bank to complete the paragraph.</p>

      <div className="p-6 bg-gray-50 rounded-lg border">
        <p className="text-lg leading-loose">{renderParagraph()}</p>
      </div>

      <div onDragOver={handleDragOver} onDrop={handleDropOnBank} className="mt-8 p-4 bg-gray-100 rounded-lg min-h-[80px]">
        <h3 className="font-bold mb-2">Word Bank:</h3>
        <div className="flex flex-wrap gap-4">
          {wordBank.map(word => (
            <div key={word} draggable onDragStart={(e) => handleDragStart(e, word, 'bank')} className="p-2 px-4 bg-blue-500 text-white rounded-md shadow cursor-grab active:cursor-grabbing">
              {word}
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-8 text-center">
        <button
          onClick={handleCheckAnswers}
          disabled={Object.keys(placedWords).length !== activity6Data.wordBank.length}
          className="py-3 px-8 rounded-md text-white font-semibold transition bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Check Answers
        </button>
      </div>
    </div>
  );
};

export default Activity6_ParagraphFill;
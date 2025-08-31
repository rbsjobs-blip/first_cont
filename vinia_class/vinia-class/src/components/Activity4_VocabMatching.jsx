// src/components/Activity4_VocabMatching.jsx
import React, { useState } from 'react';
import { activity4Data } from '../data/activity4Data';
import { CheckCircle } from 'lucide-react';

const Activity4_VocabMatching = () => {
  const [words, setWords] = useState(activity4Data.words);
  const [definitions, setDefinitions] = useState(activity4Data.definitions.map(d => ({ ...d, matchedWord: null, status: 'default' })));
  const [draggedWord, setDraggedWord] = useState(null);
  const [score, setScore] = useState(0);

  const handleDragStart = (e, word) => {
    setDraggedWord(word);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, definition) => {
    e.preventDefault();
    if (!draggedWord || definition.matchedWord) return;

    if (draggedWord.matchId === definition.id) {
      setScore(prev => prev + 1);
      setWords(prevWords => prevWords.filter(w => w.id !== draggedWord.id));
      setDefinitions(prevDefs => prevDefs.map(def => 
        def.id === definition.id ? { ...def, matchedWord: draggedWord.text, status: 'correct' } : def
      ));
    } else {
      setDefinitions(prevDefs => prevDefs.map(def => 
        def.id === definition.id ? { ...def, status: 'incorrect' } : def
      ));
      setTimeout(() => {
        setDefinitions(prevDefs => prevDefs.map(def => 
          def.id === definition.id ? { ...def, status: 'default' } : def
        ));
      }, 1000);
    }
    setDraggedWord(null);
  };

  const getDropzoneClass = (def) => {
    let baseClass = "p-4 border-2 border-dashed rounded-lg h-24 flex items-center justify-center text-center transition-colors duration-300";
    if (def.status === 'correct') {
      return `${baseClass} bg-green-100 border-green-400`;
    }
    if (def.status === 'incorrect') {
      return `${baseClass} bg-red-100 border-red-400 animate-shake`;
    }
    return `${baseClass} border-gray-300 hover:bg-gray-100`;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Vocabulary Matching</h2>
      <p className="text-gray-600 mb-4">Drag the word on the left to its matching definition on the right.</p>
      <div className="text-right font-bold text-xl mb-6">Score: {score} / {activity4Data.words.length}</div>

      {score === activity4Data.words.length ? (
        <div className="text-center p-8 bg-green-100 rounded-lg">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-3xl font-bold text-green-700">Congratulations!</h3>
          <p className="text-lg text-gray-600 mt-2">You've matched all the words correctly.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            {words.map(word => (
              <div
                key={word.id}
                draggable
                onDragStart={(e) => handleDragStart(e, word)}
                className="p-4 bg-blue-500 text-white rounded-lg shadow-md cursor-grab active:cursor-grabbing"
              >
                {word.text}
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {definitions.map(def => (
              <div
                key={def.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, def)}
                className={getDropzoneClass(def)}
              >
                {def.matchedWord ? (
                  <span className="font-semibold text-gray-800">{def.matchedWord}</span>
                ) : (
                  <span className="text-gray-500">{def.text}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Activity4_VocabMatching;
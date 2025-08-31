// src/components/Activity3_VocabReading.jsx
import React, { useState, useRef } from 'react';
import { PlayCircle, PauseCircle } from 'lucide-react';
import { activity3Data } from '../data/activity3Data';

const Activity3_VocabReading = () => {
  const [tooltip, setTooltip] = useState({
    visible: false,
    content: '',
    x: 0,
    y: 0,
  });
  const containerRef = useRef(null);

  const handleMouseOver = (word, event) => {
    const definition = activity3Data.definitions[word];
    if (definition) {
      const rect = event.target.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();
      
      setTooltip({
        visible: true,
        content: definition,
        x: rect.left - containerRect.left + rect.width / 2,
        y: rect.top - containerRect.top,
      });
    }
  };

  const handleMouseOut = () => {
    setTooltip({ ...tooltip, visible: false });
  };

  const parseText = (text) => {
    const parts = text.split(/\|\|(.*?)\|\|/g);
    return parts.map((part, index) => {
      const isVocabWord = index % 2 !== 0;
      if (isVocabWord) {
        return (
          <span
            key={index}
            className="font-bold text-blue-600 cursor-pointer hover:underline"
            onMouseOver={(e) => handleMouseOver(part, e)}
            onMouseOut={handleMouseOut}
          >
            {part}
          </span>
        );
      }
      return part.split('\\n').map((line, i) => (
        <React.Fragment key={`${index}-${i}`}>
          {line}
          {i < part.split('\\n').length - 1 && <br />}
        </React.Fragment>
      ));
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md animate-fade-in" ref={containerRef}>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Vocabulary in Context</h2>
      
      <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg mb-6">
        <button className="text-blue-600 hover:text-blue-800">
          <PlayCircle size={40} />
        </button>
        <div className="w-full bg-gray-300 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '15%' }}></div>
        </div>
      </div>

      <div className="relative">
        {tooltip.visible && (
          <div
            className="absolute z-10 p-3 bg-gray-800 text-white text-sm rounded-lg shadow-lg pointer-events-none transition-opacity duration-200"
            style={{
              left: `${tooltip.x}px`,
              top: `${tooltip.y}px`,
              transform: 'translate(-50%, -110%)',
              opacity: 1,
            }}
          >
            {tooltip.content}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-[-8px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-gray-800"></div>
          </div>
        )}
        <p className="text-lg leading-relaxed text-gray-700 whitespace-pre-line">
          {parseText(activity3Data.text)}
        </p>
      </div>
    </div>
  );
};

export default Activity3_VocabReading;

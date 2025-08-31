// src/components/Activity7_MindMap.jsx
import React, { useState } from 'react';
import { activity7Data } from '../data/activity7Data';
import { PlayCircle, CheckCircle, XCircle } from 'lucide-react';

const Activity7_MindMap = () => {
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);

  const handleInputChange = (id, value) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
    setResults(null);
  };

  const handleCheckAnswers = () => {
    const newResults = {};
    Object.keys(activity7Data.answers).forEach(key => {
      newResults[key] = answers[key]?.trim().toLowerCase() === activity7Data.answers[key];
    });
    setResults(newResults);
  };

  const renderTextWithInput = (text) => {
    return text.split(/(\[\d\])/g).map((part, index) => {
      if (!/\[\d\]/.test(part)) return <span key={index}>{part}</span>;
      
      const id = part.replace(/[[]]/g, '');
      const isCorrect = results ? results[id] : null;
      
      let feedbackClasses = 'border-gray-300 focus:border-blue-500';
      if (isCorrect === true) feedbackClasses = 'border-green-500 bg-green-50';
      if (isCorrect === false) feedbackClasses = 'border-red-500 bg-red-50';

      return (
        <React.Fragment key={index}>
          <input
            type="text"
            value={answers[id] || ''}
            onChange={(e) => handleInputChange(id, e.target.value)}
            className={`border-b-2 ${feedbackClasses} text-center mx-1 p-1 w-32 focus:outline-none transition-colors`}
            aria-label={`Answer for blank ${id}`}
          />
          {results && (
            <span className="inline-block align-middle ml-1">
              {isCorrect ? <CheckCircle className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
            </span>
          )}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Mind Map Audio Exercise</h2>
      
      <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg mb-6">
        <button className="text-blue-600 hover:text-blue-800">
          <PlayCircle size={40} />
        </button>
        <p className="text-gray-600">Listen to the audio and complete the notes in the mind map below.</p>
      </div>

      <div className="border-2 border-gray-300 rounded-lg p-6 flex flex-col items-center gap-8">
        <div className="bg-blue-600 text-white font-bold py-3 px-6 rounded-full shadow-lg">
          {activity7Data.mindMapStructure.center}
        </div>

        <div className="w-full flex flex-col md:flex-row justify-around gap-6">
          {activity7Data.mindMapStructure.branches.map((branch, index) => (
            <div key={index} className="flex flex-col items-center gap-4 p-4 border rounded-lg flex-1">
              <div className="bg-blue-200 text-blue-800 font-semibold py-2 px-4 rounded-md">
                {branch.title}
              </div>
              <div className="space-y-4">
                {branch.items?.map((item, i) => (
                  <div key={i} className="text-gray-700">{renderTextWithInput(item)}</div>
                ))}
                {branch.subBranches?.map((sub, i) => (
                  <div key={i} className="flex flex-col items-start gap-2 mt-4">
                    <div className="bg-gray-200 text-gray-800 py-1 px-3 rounded-md self-center">{sub.title}</div>
                    <div className="space-y-3 mt-2 p-2">
                      {sub.items.map((item, j) => (
                        <div key={j} className="text-gray-700">{renderTextWithInput(item)}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-8 text-center">
        <button
          onClick={handleCheckAnswers}
          className="py-3 px-8 rounded-md text-white font-semibold transition bg-blue-600 hover:bg-blue-700"
        >
          Check Answers
        </button>
      </div>
    </div>
  );
};

export default Activity7_MindMap;
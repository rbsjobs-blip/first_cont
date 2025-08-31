// src/components/Activity5_Collocations.jsx
import React, { useState } from 'react';
import { activity5Data } from '../data/activity5Data';
import { CheckCircle, XCircle } from 'lucide-react';

const Activity5_Collocations = () => {
  const [userAnswers, setUserAnswers] = useState({});
  const [results, setResults] = useState(null);

  const handleSelectChange = (sentenceId, selectedValue) => {
    setUserAnswers(prev => ({
      ...prev,
      [sentenceId]: selectedValue,
    }));
    setResults(null); // Reseta os resultados se o usuário mudar uma resposta
  };

  const handleCheckAnswers = () => {
    const newResults = {};
    let score = 0;
    activity5Data.sentences.forEach(sentence => {
      if (userAnswers[sentence.id] === sentence.answer) {
        newResults[sentence.id] = 'correct';
        score++;
      } else {
        newResults[sentence.id] = 'incorrect';
      }
    });
    newResults.score = score;
    setResults(newResults);
  };

  const allAnswered = activity5Data.sentences.length === Object.keys(userAnswers).length;

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Collocations Gap-Fill</h2>
      <p className="text-gray-600 mb-6">Select the correct word to complete each sentence.</p>

      <div className="space-y-6">
        {activity5Data.sentences.map((sentence, index) => (
          <div key={sentence.id} className="flex items-center gap-4">
            <span className="font-semibold text-gray-500">{index + 1}.</span>
            <div className="flex-grow flex items-center flex-wrap gap-2 text-lg">
              <span>{sentence.prefix}</span>
              <select
                value={userAnswers[sentence.id] || ""}
                onChange={(e) => handleSelectChange(sentence.id, e.target.value)}
                className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="" disabled>...select...</option>
                {activity5Data.options.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <span>{sentence.suffix}</span>
            </div>
            {results && (
              <div className="w-6 h-6">
                {results[sentence.id] === 'correct' && <CheckCircle className="text-green-500" />}
                {results[sentence.id] === 'incorrect' && <XCircle className="text-red-500" />}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={handleCheckAnswers}
          disabled={!allAnswered || !!results}
          className="py-3 px-8 rounded-md text-white font-semibold transition bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Check All Answers
        </button>
      </div>

      {results && (
        <div className="mt-6 p-4 bg-gray-100 rounded-lg text-center">
          <h3 className="text-xl font-bold">Your score: {results.score} / {activity5Data.sentences.length}</h3>
        </div>
      )}
    </div>
  );
};

export default Activity5_Collocations;
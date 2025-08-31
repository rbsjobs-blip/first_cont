// src/components/Activity9_VideoDetails.jsx
import React, { useState } from 'react';
import { videoPodcastData } from '../data/activity8_9_10_Data';
import VideoPlayer from './VideoPlayer';

const Activity9_VideoDetails = () => {
  const activityData = videoPodcastData.activity9;
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);

  const handleInputChange = (participantId, fieldLabel, value) => {
    setAnswers(prev => ({
      ...prev,
      [participantId]: {
        ...prev[participantId],
        [fieldLabel]: value,
      },
    }));
    setResults(null);
  };

  const handleCheckAnswers = () => {
    const newResults = {};
    activityData.participants.forEach(p => {
      newResults[p.id] = {};
      p.fields.forEach(field => {
        const userAnswer = answers[p.id]?.[field.label]?.trim().toLowerCase();
        newResults[p.id][field.label] = userAnswer === field.answer;
      });
    });
    setResults(newResults);
  };

  const getInputClass = (participantId, fieldLabel) => {
    let baseClass = "w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 transition-colors";
    if (!results) return baseClass;
    
    const isCorrect = results[participantId]?.[fieldLabel];
    if (isCorrect === true) return `${baseClass} bg-green-50 border-green-500`;
    if (isCorrect === false) return `${baseClass} bg-red-50 border-red-500`;
    return baseClass;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">{activityData.title}</h2>
      
      <VideoPlayer src={videoPodcastData.videoUrl} />

      <div className="mt-8">
        <p className="text-lg text-gray-600 mb-6">{activityData.instructions}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activityData.participants.map(p => (
            <div key={p.id} className="p-4 bg-gray-50 rounded-lg border">
              <h3 className="text-xl font-bold text-center text-blue-700 mb-4">{p.name}</h3>
              <div className="space-y-4">
                {p.fields.map(field => (
                  <div key={field.label}>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{field.label}</label>
                    <input
                      type="text"
                      value={answers[p.id]?.[field.label] || ''}
                      onChange={(e) => handleInputChange(p.id, field.label, e.target.value)}
                      className={getInputClass(p.id, field.label)}
                    />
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

export default Activity9_VideoDetails;
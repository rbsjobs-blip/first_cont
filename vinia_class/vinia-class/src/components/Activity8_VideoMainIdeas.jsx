// src/components/Activity8_VideoMainIdeas.jsx
import React, { useState } from 'react';
import { videoPodcastData } from '../data/activity8_9_10_Data';
import VideoPlayer from './VideoPlayer';
import { CheckSquare, Square, CheckCircle, XCircle } from 'lucide-react';

const Activity8_VideoMainIdeas = () => {
  const activityData = videoPodcastData.activity8;
  const [selectedTopics, setSelectedTopics] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleTopicSelect = (topicId) => {
    setSelectedTopics(prev => ({
      ...prev,
      [topicId]: !prev[topicId]
    }));
  };

  const handleSubmit = () => {
    setShowResults(true);
  };

  const getResultIcon = (topic) => {
    if (!showResults) return null;
    const isSelected = !!selectedTopics[topic.id];
    const isCorrectSelection = isSelected === topic.isCorrect;
    
    // Mostra verde se a seleção estiver correta (marcou o certo, não marcou o errado)
    if (isCorrectSelection) {
      return <CheckCircle className="w-6 h-6 text-green-500" />;
    } else {
      return <XCircle className="w-6 h-6 text-red-500" />;
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">{activityData.title}</h2>
      
      <VideoPlayer src={videoPodcastData.videoUrl} />

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">{activityData.question}</h3>
        <div className="space-y-3">
          {activityData.topics.map(topic => (
            <div key={topic.id} className={`flex items-center justify-between p-3 rounded-md border ${showResults && !topic.isCorrect && selectedTopics[topic.id] ? 'bg-red-50' : 'bg-gray-50'}`}>
              <label className={`flex items-center ${showResults ? 'cursor-default' : 'cursor-pointer'}`}>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={!!selectedTopics[topic.id]}
                  onChange={() => handleTopicSelect(topic.id)}
                  disabled={showResults}
                />
                {selectedTopics[topic.id] ? (
                  <CheckSquare className="w-6 h-6 text-blue-600 mr-3" />
                ) : (
                  <Square className="w-6 h-6 text-gray-400 mr-3" />
                )}
                <span className="text-gray-800">{topic.text}</span>
              </label>
              {getResultIcon(topic)}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={handleSubmit}
          disabled={showResults}
          className="py-3 px-8 rounded-md text-white font-semibold transition bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
        >
          Submit Answers
        </button>
      </div>
    </div>
  );
};

export default Activity8_VideoMainIdeas;
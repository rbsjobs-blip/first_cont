// src/components/Activity10_VideoInference.jsx
import React, { useState } from 'react';
import { videoPodcastData } from '../data/activity8_9_10_Data';
import VideoPlayer from './VideoPlayer';
import { CheckCircle } from 'lucide-react';

const Activity10_VideoInference = () => {
  const activityData = videoPodcastData.activity10;
  const [statements, setStatements] = useState(activityData.statements);
  const [speakers, setSpeakers] = useState(activityData.speakers.map(s => ({ ...s, matchedStatement: null, status: 'default' })));
  const [draggedStatement, setDraggedStatement] = useState(null);
  const [score, setScore] = useState(0);

  const handleDragStart = (e, statement) => {
    setDraggedStatement(statement);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, speaker) => {
    e.preventDefault();
    if (!draggedStatement || speaker.matchedStatement) return;

    if (draggedStatement.correctSpeaker === speaker.id) {
      setScore(prev => prev + 1);
      setStatements(prev => prev.filter(s => s.id !== draggedStatement.id));
      setSpeakers(prev => prev.map(s => 
        s.id === speaker.id ? { ...s, matchedStatement: draggedStatement.text, status: 'correct' } : s
      ));
    } else {
      setSpeakers(prev => prev.map(s => 
        s.id === speaker.id ? { ...s, status: 'incorrect' } : s
      ));
      setTimeout(() => {
        setSpeakers(prev => prev.map(s => 
          s.id === speaker.id ? { ...s, status: 'default' } : s
        ));
      }, 1000);
    }
    setDraggedStatement(null);
  };

  const getDropzoneClass = (speaker) => {
    let baseClass = "p-4 border-2 border-dashed rounded-lg h-28 flex flex-col items-center justify-center text-center transition-colors duration-300";
    if (speaker.status === 'correct') return `${baseClass} bg-green-100 border-green-400`;
    if (speaker.status === 'incorrect') return `${baseClass} bg-red-100 border-red-400 animate-shake`;
    return `${baseClass} border-gray-300 hover:bg-gray-100`;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">{activityData.title}</h2>
      
      <VideoPlayer src={videoPodcastData.videoUrl} />

      <div className="mt-8">
        <p className="text-lg text-gray-600 mb-6">{activityData.instructions}</p>
        
        {score === activityData.statements.length ? (
          <div className="text-center p-8 bg-green-100 rounded-lg">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-3xl font-bold text-green-700">Well Done!</h3>
            <p className="text-lg text-gray-600 mt-2">You've matched all the statements correctly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Statements Column */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-center">Statements</h3>
              {statements.map(stmt => (
                <div
                  key={stmt.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, stmt)}
                  className="p-4 bg-yellow-400 text-gray-800 rounded-lg shadow-md cursor-grab active:cursor-grabbing"
                >
                  "{stmt.text}"
                </div>
              ))}
            </div>

            {/* Speakers Column */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-center">Speakers</h3>
              {speakers.map(speaker => (
                <div
                  key={speaker.id}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, speaker)}
                  className={getDropzoneClass(speaker)}
                >
                  <div className="font-bold text-2xl text-blue-700 mb-2">{speaker.name}</div>
                  {speaker.matchedStatement && (
                    <p className="text-sm text-gray-700">"{speaker.matchedStatement}"</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Activity10_VideoInference;
// src/components/Activity2_Checklist.jsx
import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Mic, StopCircle, Play, Save } from 'lucide-react';
import { activity2Data } from '../data/activity2Data';
import { useLessonContext } from '../contexts/useLesson';

const Activity2_Checklist = () => {
  const { setLessonState } = useLessonContext();
  const [checkedItems, setCheckedItems] = useState({});
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showRecorder, setShowRecorder] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleCheckboxChange = (item) => {
    const newCheckedItems = {
      ...checkedItems,
      [item]: !checkedItems[item],
    };
    setCheckedItems(newCheckedItems);

    setShowRecorder(Object.values(newCheckedItems).some(Boolean));

    setLessonState(prevState => ({
      ...prevState,
      studentResponses: {
        ...prevState.studentResponses,
        activity2: {
          checklist: newCheckedItems
        }
      }
    }));
  };

  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer(prevTimer => {
          if (prevTimer >= 29) {
            clearInterval(interval);
            setIsRecording(false);
            return 30;
          }
          return prevTimer + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleRecord = () => {
    setTimer(0);
    setIsRecording(true);
    setIsSaved(false);
  };

  const handleStop = () => {
    setIsRecording(false);
  };
  
  const handleSave = () => {
    setIsSaved(true);
    console.log("Simulated recording saved.");
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${secs}`;
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">{activity2Data.title}</h2>
      <p className="text-gray-600 mb-6">{activity2Data.instructions}</p>
      
      <div className="space-y-3 mb-8">
        {activity2Data.items.map((item, index) => (
          <label key={index} className="flex items-center p-3 rounded-md hover:bg-gray-100 transition cursor-pointer">
            <input
              type="checkbox"
              className="hidden"
              checked={!!checkedItems[item]}
              onChange={() => handleCheckboxChange(item)}
            />
            {checkedItems[item] ? (
              <CheckSquare className="w-6 h-6 text-blue-600 mr-3" />
            ) : (
              <Square className="w-6 h-6 text-gray-400 mr-3" />
            )}
            <span className="text-lg text-gray-800">{item}</span>
          </label>
        ))}
      </div>

      {showRecorder && (
        <div className="p-6 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
          <p className="text-lg font-medium text-gray-700 mb-4 text-center">{activity2Data.followUpPrompt}</p>
          <div className="flex flex-col items-center gap-4">
            <div className="text-3xl font-mono" style={{ color: isRecording ? '#ef4444' : '#374151' }}>
              {formatTime(timer)} / 00:30
            </div>
            <div className="flex items-center gap-4">
              {!isRecording ? (
                <button onClick={handleRecord} className="p-4 bg-red-500 text-white rounded-full hover:bg-red-600 transition shadow-lg">
                  <Mic size={28} />
                </button>
              ) : (
                <button onClick={handleStop} className="p-4 bg-gray-700 text-white rounded-full hover:bg-gray-800 transition shadow-lg animate-pulse">
                  <StopCircle size={28} />
                </button>
              )}
              <button disabled={isRecording || timer === 0} className="p-3 bg-gray-200 text-gray-700 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed">
                <Play size={24} />
              </button>
              <button onClick={handleSave} disabled={isRecording || timer === 0} className="p-3 bg-blue-500 text-white rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600">
                <Save size={24} />
              </button>
            </div>
             {isSaved && <p className="text-green-600 mt-2">Your audio has been saved!</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Activity2_Checklist;

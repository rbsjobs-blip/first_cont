// src/components/NavigationControls.jsx
import React from 'react';
import { useLessonContext } from '../contexts/useLesson';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const NavigationControls = () => {
  const { lessonState, setLessonState } = useLessonContext();
  const { currentActivity, totalActivities } = lessonState;

  const goToPrevious = () => {
    if (currentActivity > 1) {
      setLessonState(prev => ({ ...prev, currentActivity: prev.currentActivity - 1 }));
    }
  };

  const goToNext = () => {
    if (currentActivity < totalActivities) {
      setLessonState(prev => ({ ...prev, currentActivity: prev.currentActivity + 1 }));
    }
  };

  return (
    <div className="flex justify-between items-center mt-8 p-4 bg-white rounded-lg shadow-md">
      <button
        onClick={goToPrevious}
        disabled={currentActivity === 1}
        className="flex items-center gap-2 py-2 px-4 rounded-md text-white font-semibold transition bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        <ArrowLeft size={20} />
        Previous
      </button>
      
      <div className="font-bold text-gray-700">
        Activity {currentActivity} of {totalActivities}
      </div>

      <button
        onClick={goToNext}
        disabled={currentActivity === totalActivities}
        className="flex items-center gap-2 py-2 px-4 rounded-md text-white font-semibold transition bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        Next
        <ArrowRight size={20} />
      </button>
    </div>
  );
};

export default NavigationControls;
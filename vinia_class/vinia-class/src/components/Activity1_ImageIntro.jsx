import React, { useState } from 'react';
import { useLessonContext } from '../contexts/useLesson';
import { activity1Data } from '../data/activity1Data';
import introImage from '../assets/images/img_activity_1_intro.png';

const Activity1_ImageIntro = () => {
  const { setLessonState } = useLessonContext();
  const [response1, setResponse1] = useState('');
  const [response2, setResponse2] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isButtonDisabled = response1.length < 10 || response2.length < 10;

  const handleSubmit = () => {
    setLessonState(prevState => ({
      ...prevState,
      studentResponses: {
        ...prevState.studentResponses,
        activity1: {
          [activity1Data.questions[0].id]: response1,
          [activity1Data.questions[1].id]: response2,
        }
      }
    }));
    setSubmitted(true);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <div className="flex flex-col md:flex-row gap-8 items-center">
        <div className="md:w-1/2">
          <img 
            src={introImage} 
            alt={activity1Data.imageAlt} 
            className="rounded-lg w-full max-w-sm mx-auto shadow-lg" 
          />
        </div>
        <div className="md:w-1/2 flex flex-col gap-4">
          <div>
            <label htmlFor={activity1Data.questions[0].id} className="block text-lg font-medium text-gray-700 mb-2">
              {activity1Data.questions[0].text}
            </label>
            <textarea
              id={activity1Data.questions[0].id}
              value={response1}
              onChange={(e) => setResponse1(e.target.value)}
              placeholder={activity1Data.questions[0].placeholder}
              className="w-full h-24 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label htmlFor={activity1Data.questions[1].id} className="block text-lg font-medium text-gray-700 mb-2">
              {activity1Data.questions[1].text}
            </label>
            <textarea
              id={activity1Data.questions[1].id}
              value={response2}
              onChange={(e) => setResponse2(e.target.value)}
              placeholder={activity1Data.questions[1].placeholder}
              className="w-full h-24 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={isButtonDisabled}
              className={`w-full py-3 px-4 rounded-md text-white font-semibold transition ${isButtonDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              Submit
            </button>
          ) : (
            <div className="text-center p-3 bg-green-100 text-green-700 rounded-md">
              <p>Your responses have been saved!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Activity1_ImageIntro;

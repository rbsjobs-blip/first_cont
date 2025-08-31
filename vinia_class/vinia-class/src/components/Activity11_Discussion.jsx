// src/components/Activity11_Discussion.jsx
import React from 'react';
import { activity11Data } from '../data/activity11Data';
import { MessageSquareQuote, CheckCircle } from 'lucide-react';

const Activity11_Discussion = () => {
  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md animate-fade-in">
      <div className="text-center mb-8">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-800">Lesson Complete!</h2>
        <p className="text-lg text-gray-600 mt-2">Let's prepare for a discussion.</p>
      </div>

      <div className="p-6 bg-gray-50 rounded-lg border">
        <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-center">{activity11Data.title}</h3>
        <ul className="space-y-4">
          {activity11Data.questions.map((question, index) => (
            <li key={index} className="flex items-start gap-4">
              <MessageSquareQuote className="w-6 h-6 text-blue-500 mt-1 flex-shrink-0" />
              <p className="text-lg text-gray-700">{question}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 text-center">
        <button
          className="py-3 px-8 rounded-md text-white font-semibold transition bg-blue-600 hover:bg-blue-700"
        >
          Ready to Discuss
        </button>
      </div>
    </div>
  );
};

export default Activity11_Discussion;
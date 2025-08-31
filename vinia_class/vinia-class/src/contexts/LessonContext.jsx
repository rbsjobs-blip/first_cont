// src/contexts/LessonContext.jsx
import React, { createContext, useState } from 'react';

// eslint-disable-next-line react-refresh/only-export-components
export const LessonContext = createContext();

export const LessonProvider = ({ children }) => {
  const [lessonState, setLessonState] = useState({
    currentActivity: 1,
    totalActivities: 11,
    studentResponses: {},
  });

  const value = {
    lessonState,
    setLessonState,
  };

  return (
    <LessonContext.Provider value={value}>
      {children}
    </LessonContext.Provider>
  );
};

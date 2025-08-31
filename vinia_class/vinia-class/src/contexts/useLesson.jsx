// src/contexts/useLesson.jsx
import { useContext } from 'react';
import { LessonContext } from './LessonContext.jsx';

export const useLessonContext = () => {
  return useContext(LessonContext);
};

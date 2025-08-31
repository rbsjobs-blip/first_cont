// src/components/ActivityContainer.jsx
import React from 'react';
import { useLessonContext } from '../contexts/useLesson';

import Activity1_ImageIntro from './Activity1_ImageIntro';
import Activity2_Checklist from './Activity2_Checklist';
import Activity3_VocabReading from './Activity3_VocabReading';
import Activity4_VocabMatching from './Activity4_VocabMatching';
import Activity5_Collocations from './Activity5_Collocations';
import Activity6_ParagraphFill from './Activity6_ParagraphFill';
import Activity7_MindMap from './Activity7_MindMap';
import Activity8_VideoMainIdeas from './Activity8_VideoMainIdeas';
import Activity9_VideoDetails from './Activity9_VideoDetails';
import Activity10_VideoInference from './Activity10_VideoInference';
import Activity11_Discussion from './Activity11_Discussion';

const ActivityContainer = () => {
  const { lessonState } = useLessonContext();
  const { currentActivity } = lessonState;

  const renderActivity = () => {
    switch (currentActivity) {
      case 1:
        return <Activity1_ImageIntro />;
      case 2:
        return <Activity2_Checklist />;
      case 3:
        return <Activity3_VocabReading />;
      case 4:
        return <Activity4_VocabMatching />;
      case 5:
        return <Activity5_Collocations />;
      case 6:
        return <Activity6_ParagraphFill />;
      case 7:
        return <Activity7_MindMap />;
      case 8:
        return <Activity8_VideoMainIdeas />;
      case 9:
        return <Activity9_VideoDetails />;
      case 10:
        return <Activity10_VideoInference />;
      case 11:
        return <Activity11_Discussion />;
      default:
        return <div>Activity {currentActivity} not found or not yet implemented.</div>;
    }
  };

  return (
    <div className="activity-wrapper">
      {renderActivity()}
    </div>
  );
};

export default ActivityContainer;
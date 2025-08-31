# GEMINI.md - Interactive ESL Lesson Implementation Guide
## Unit 2: Expectations - Digital Interactive Activities

### CRITICAL CONSTRAINTS
⚠️ **BROWSER STORAGE RESTRICTION**: Never use localStorage, sessionStorage, or any browser storage APIs. These will cause artifacts to fail. Use only React state (useState, useReducer) for all data persistence.

### PROJECT OVERVIEW
Transform the provided ESL textbook materials (Unit 2: Expectations) into 11 interactive digital activities using React. The lesson focuses on vocabulary related to expectations, listening comprehension, and discussion skills.

### IMPLEMENTATION STRATEGY
**Phase 1**: Core vocabulary activities (Activities 1-6)
**Phase 2**: Audio/video activities (Activities 7-9) 
**Phase 3**: Assessment and discussion (Activities 10-11)

### TECHNICAL ARCHITECTURE

#### State Management
```javascript
const [lessonState, setLessonState] = useState({
  currentActivity: 1,
  totalActivities: 11,
  studentResponses: {},
  vocabulary: {
    words: [...], // Pre-loaded vocabulary data
    completedMatches: [],
    scores: {}
  },
  progress: {
    activitiesCompleted: [],
    currentPhase: 'engage'
  }
});
```

#### Navigation System
- Previous/Next buttons for activity navigation
- Progress indicator (X of 11 activities completed)
- Phase indicators: Engage → Study → Activate

### ACTIVITY SPECIFICATIONS

#### **Activity 1: Title & Image Introduction**
**Type**: Static Display with Text Input
**Purpose**: Warm-up discussion about career expectations

```javascript
const activity1Data = {
  title: "Unit 2: Expectations",
  imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d", // Professional man with laptop
  imageAlt: "Young man with glasses working on laptop",
  questions: [
    {
      id: "q1",
      text: "What do you think this man is working on?",
      placeholder: "Type your thoughts here..."
    },
    {
      id: "q2", 
      text: "What expectations do you think he has for his career?",
      placeholder: "Share your ideas..."
    }
  ]
};
```

**UI Requirements**:
- Responsive image display (max-width: 500px)
- Two textarea elements (min-height: 80px each)
- Submit button (disabled until both fields have 10+ characters)
- Success message on submission

#### **Activity 2: Personal Expectations Checklist**
**Type**: Interactive Checklist with Simulated Audio Recording
**Purpose**: Self-reflection on family expectations

```javascript
const activity2Data = {
  title: "Common Parental Expectations",
  instructions: "Check (✔) the expectations your family have/had of you.",
  items: [
    "Do well in your studies",
    "Go to college", 
    "Get a good job with a good salary",
    "Be independent",
    "Help support your family",
    "Help out with household chores",
    "Follow a particular schedule or routine"
  ],
  followUpPrompt: "Choose one expectation you checked and explain it in 30 seconds"
};
```

**UI Requirements**:
- Custom checkboxes with hover states
- Recording simulation (fake timer, record/stop buttons)
- Visual feedback for "recording" state
- Playback simulation with audio wave visualization

#### **Activity 3: Vocabulary in Context**
**Type**: Enhanced Reading with Hover Definitions
**Purpose**: Introduce key vocabulary through contextual reading

```javascript
const activity3Data = {
  text: `Your family may have high <span class="vocab-word" data-word="expectations">expectations</span> for your career and personal life. Maybe they want you to attend a top university. Or they hope you will get a great job with a high <span class="vocab-word" data-word="salary">salary</span>. High expectations can encourage people to work hard, but what happens if your application to a top university is <span class="vocab-word" data-word="rejected">rejected</span>, or you get a job that doesn't pay very much?

According to research, increasing parental expectations over the past decades is causing an increase in perfectionism among college students. Professor Thomas Curran, the lead researcher, points out that overly high expectations can be damaging to young people's mental health. Young people may use these expectations as a way of measuring their capabilities. So when things don't <span class="vocab-word" data-word="work out">work out</span>, they may feel <span class="vocab-word" data-word="disappointed">disappointed</span> and <span class="vocab-word" data-word="blame">blame</span> themselves for not being good enough.

The real cause, however, is a <span class="vocab-word" data-word="conflict">conflict</span> between expectations and reality. It's therefore important to learn how to <span class="vocab-word" data-word="manage">manage</span> expectations from other people, and to set <span class="vocab-word" data-word="realistic">realistic</span> goals. If you have more realistic expectations, you are more likely to meet them, and everyone can feel happy and <span class="vocab-word" data-word="proud">proud</span> instead.`,
  
  definitions: {
    "expectations": "what you think or hope will happen",
    "salary": "money you get from your job",
    "rejected": "to not choose or accept something",
    "work out": "to happen as planned",
    "disappointed": "unhappy because something was not as expected",
    "blame": "to think someone is responsible for something bad",
    "conflict": "a situation in which things don't fit together",
    "manage": "to deal with something effectively", 
    "realistic": "possible to do",
    "proud": "feeling pleased about something you have done"
  }
};
```

**UI Requirements**:
- Simulated audio player with play/pause buttons
- Tooltip component for definitions (position: absolute, z-index: 1000)
- Smooth hover animations
- Text highlighting during "audio playback" simulation

#### **Activity 4: Vocabulary Matching (Drag-and-Drop)**
**Type**: Interactive Drag-and-Drop Matching
**Purpose**: Vocabulary reinforcement through active matching

```javascript
const activity4Data = {
  words: ["proud", "realistic", "salary", "disappointed", "expectations", "manage", "blame", "conflict", "work out", "rejected"],
  definitions: [
    "feeling pleased about something you have done",
    "possible to do", 
    "money you get from your job",
    "unhappy because something was not as expected",
    "what you think or hope will happen",
    "to deal with something effectively",
    "to think someone is responsible for something bad happening",
    "a situation in which things don't fit together", 
    "to happen as planned",
    "to not choose or accept something"
  ]
};
```

**UI Requirements**:
- Two-column layout: Words (left) | Definitions (right)
- Drag-and-drop functionality with visual feedback
- Success animation for correct matches
- Error animation for incorrect attempts
- Score tracking (X/10 matched)

#### **Activity 5: Collocations Gap-Fill**
**Type**: Dropdown Selection Exercise
**Purpose**: Learn common collocations with "expectations"

```javascript
const activity5Data = {
  options: ["fulfill", "manage", "exceeded", "set"],
  sentences: [
    {
      prefix: "The online course that I took didn't really",
      suffix: "my expectations.",
      answer: "fulfill"
    },
    {
      prefix: "You can learn to",
      suffix: "other people's expectations successfully.", 
      answer: "manage"
    },
    {
      prefix: "It is important to",
      suffix: "realistic expectations, not ones that are too high.",
      answer: "set"
    },
    {
      prefix: "I didn't think the food would be good but it has",
      suffix: "my expectations.",
      answer: "exceeded"
    }
  ]
};
```

**UI Requirements**:
- Sentence display with embedded dropdowns
- Custom-styled select elements
- Immediate feedback on selection
- "Check All Answers" functionality

#### **Activity 6: Paragraph Completion**
**Type**: Word Bank Drag-and-Drop
**Purpose**: Contextual vocabulary application

```javascript
const activity6Data = {
  paragraph: "Should we [1] parents for having high [2] of their children? In Curran's view, parents may simply be anxious to help their children succeed in an increasingly competitive world. Things like good academic results and jobs with high [3] are often viewed as indicators of success. Thus, Curran believes that a bigger problem is the amount of pressure that society places on young people. So how can parents help their children deal with expectations and set [4] goals? Curran suggests that it's important for parents to teach their children that it's OK even if they fail or if things don't [5] as they wanted.",
  wordBank: ["blame", "expectations", "salaries", "realistic", "work out"],
  correctAnswers: {
    1: "blame",
    2: "expectations", 
    3: "salaries",
    4: "realistic",
    5: "work out"
  }
};
```

#### **Activity 7: Mind Map Audio Exercise**
**Type**: Simulated Audio with Interactive Mind Map
**Purpose**: Note-taking skills development

```javascript
const activity7Data = {
  audioScript: "In the past, young women were expected to get married and have children, taking care of the home. Few women went against the expectations set by the community. Now, things have changed significantly. In terms of education, young women go to college at rates equal to or higher than men. For work, they get jobs and pursue careers like men do.",
  mindMapStructure: {
    center: "Expectations of women",
    branches: {
      past: {
        items: [
          "Young women expected to [1] and [2] take care of the home",
          "Few women [3] the expectations by the community"
        ]
      },
      now: {
        education: "Young women [4]",
        work: "They [5] like men"
      }
    }
  },
  answers: {
    1: "get married",
    2: "have children", 
    3: "went against",
    4: "go to college",
    5: "get jobs"
  }
};
```

#### **Activity 8-10: Video Podcast Series**
**Type**: Simulated Video with Progressive Tasks
**Purpose**: Listening comprehension and inference skills

**Part 1 - Main Ideas** (Multiple Choice)
**Part 2 - Detail Extraction** (Mind Map Fill-in)
**Part 3 - Speaker Inference** (Drag-and-Drop Matching)

#### **Activity 11: Discussion Preparation**
**Type**: Structured Discussion Prompt System
**Purpose**: Activate learned language in communicative context

### TECHNICAL IMPLEMENTATION NOTES

#### Libraries to Use:
- **React hooks**: useState, useEffect for state management
- **Lucide React**: For icons (Play, Pause, Record, etc.)
- **Tailwind CSS**: For all styling (core utilities only)

#### State Architecture:
```javascript
const [globalState, setGlobalState] = useState({
  currentActivity: 1,
  responses: {},
  vocabulary: { learned: [], mastered: [] },
  progress: { completed: [], scores: {} },
  userPreferences: { autoAdvance: true, showHints: true }
});
```

#### Component Structure:
```
App
├── ProgressBar
├── ActivityContainer
│   ├── Activity1_ImageIntro
│   ├── Activity2_Checklist  
│   ├── Activity3_VocabReading
│   ├── Activity4_VocabMatching
│   ├── Activity5_Collocations
│   ├── Activity6_ParagraphFill
│   ├── Activity7_MindMap
│   ├── Activity8_VideoMainIdeas
│   ├── Activity9_VideoDetails
│   ├── Activity10_VideoInference
│   └── Activity11_Discussion
└── NavigationControls
```

### VISUAL DESIGN REQUIREMENTS
- **Modern ESL Learning Aesthetic**: Clean, educational interface with engaging colors
- **Responsive Design**: Works on tablets and larger screens
- **Accessibility**: Proper contrast ratios, keyboard navigation, screen reader support
- **Micro-interactions**: Subtle animations for feedback and transitions
- **Progress Visualization**: Clear indication of completion status

### MOCK DATA STRATEGY
Since original textbook assets aren't available:
- Use Unsplash images that match the educational context
- Create realistic sample audio transcripts
- Generate appropriate video content descriptions
- Simulate authentic ESL learning scenarios

### SUCCESS CRITERIA
✅ All 11 activities function independently
✅ Smooth navigation between activities  
✅ State persists throughout session (in-memory only)
✅ Visual feedback for all interactions
✅ Responsive design works on different screen sizes
✅ Simulated audio/video provides realistic learning experience
✅ Vocabulary reinforcement across multiple activity types
✅ Clear progress tracking and completion indicators

### IMPLEMENTATION PRIORITY
1. **Phase 1**: Activities 1-3 (Foundation - Introduction and basic vocabulary)
2. **Phase 2**: Activities 4-6 (Practice - Interactive vocabulary exercises)  
3. **Phase 3**: Activities 7-11 (Application - Advanced comprehension and discussion)

Build incrementally, testing each phase before proceeding to the next. Focus on creating a cohesive learning experience that maintains student engagement while effectively teaching the target vocabulary and skills.

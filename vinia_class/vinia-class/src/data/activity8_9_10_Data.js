// src/data/activity8_9_10_Data.js
export const videoPodcastData = {
  videoUrl: "podcast_segment.mp4", // Placeholder URL
  
  // Data for Activity 8: Main Ideas (Multiple Choice)
  activity8: {
    title: "Video Podcast: Main Ideas",
    question: "Watch the video and select the topics that were discussed.",
    topics: [
      { id: "t1", text: "The common types of expectations from one's family", isCorrect: true },
      { id: "t2", text: "Reasons for parents' expectations of their children's career choices", isCorrect: true },
      { id: "t3", text: "How children can learn to better manage their family's expectations", isCorrect: false },
      { id: "t4", text: "What children think about their parents' expectations", isCorrect: false }
    ]
  },

  // Data for Activity 9: Detail Extraction (Mind Map Fill-in)
  activity9: {
    title: "Video Podcast: Details",
    instructions: "Watch the video again and complete the notes for each participant.",
    participants: [
      {
        id: "J",
        name: "J",
        fields: [
          { label: "Family's expectation", answer: "engineer" },
          { label: "Personal interest", answer: "video games" },
          { label: "What he did", answer: "studied computer science" },
          { label: "Job", answer: "gaming company" },
          { label: "Today", answer: "parents are proud" }
        ]
      },
      {
        id: "W",
        name: "W",
        fields: [
          { label: "Family's expectation", answer: "doctor" },
          { label: "Personal interest", answer: "art" },
          { label: "What she did", answer: "became a doctor" },
          { label: "Job", answer: "doctor" },
          { label: "Today", answer: "feels regret" }
        ]
      },
      {
        id: "M",
        name: "M",
        fields: [
          { label: "Family's expectation", answer: "family business" },
          { label: "Personal interest", answer: "music" },
          { label: "What she did", answer: "talked to her parents" },
          { label: "Job", answer: "musician" },
          { label: "Today", answer: "parents are supportive" }
        ]
      }
    ]
  },

  // Data for Activity 10: Speaker Inference (Drag-and-Drop Matching)
  activity10: {
    title: "Video Podcast: Who Said It?",
    instructions: "Match the statement to the person who said it.",
    speakers: [
      { id: "J", name: "J" },
      { id: "W", name: "W" },
      { id: "M", name: "M" }
    ],
    statements: [
      { id: "stmt1", text: "Maybe I just wasn't strong enough to reject my family's expectations.", correctSpeaker: "W" },
      { id: "stmt2", text: "I found a way to connect my passion with a career my parents could accept.", correctSpeaker: "J" },
      { id: "stmt3", text: "Open communication was the key to making them understand my dreams.", correctSpeaker: "M" }
    ]
  }
};
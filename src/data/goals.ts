export type Goal = {
  id: string;
  text: string;
  done: boolean;
  note?: string;
  doneDate?: string;
};

export type Category = {
  id: string;
  title: string;
  emoji: string;
  goals: Goal[];
};

export const initialCategories: Category[] = [
  {
    id: "career",
    title: "Career",
    emoji: "💼",
    goals: [
      {
        id: "full-time-job",
        text: "A full-time job with good career prospects",
        done: true,
      },
      { id: "fixed-portfolio", text: "Fixed portfolio", done: true },
    ],
  },
  {
    id: "studies",
    title: "Studies",
    emoji: "📚",
    goals: [
      { id: "nr3-i", text: "NR3 I (?)", done: false },
      { id: "nr3-ii", text: "NR3 II (?)", done: false },
      { id: "ccna", text: "CCNA", done: false },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    emoji: "🗣️",
    goals: [
      { id: "english", text: "English", done: false },
      { id: "public-speaking", text: "Public speaking", done: false },
    ],
  },
  {
    id: "money",
    title: "Money",
    emoji: "💰",
    goals: [
      {
        id: "save-for-university",
        text: "Save money for university",
        done: false,
      },
      { id: "student-loan", text: "Pay off ½ of student loan", done: false },
      {
        id: "financial-freedom",
        text: "Always have enough to buy what I want / go where I want",
        done: false,
      },
    ],
  },
  {
    id: "health",
    title: "Health",
    emoji: "🌿",
    goals: [
      { id: "long-hair", text: "Healthy, long hair", done: false },
      { id: "healthy-facial", text: "Healthy facial", done: false },
      { id: "fair-skin", text: "Fair skin", done: false },
    ],
  },
  {
    id: "personal-growth",
    title: "Personal Growth",
    emoji: "🌱",
    goals: [
      { id: "great-care", text: "Great care (?)", done: false },
      { id: "say-no", text: "Say no", done: false },
      { id: "meditate", text: "Meditate", done: false },
    ],
  },
  {
    id: "fun-activities",
    title: "Fun Activities",
    emoji: "🎨",
    goals: [
      { id: "crochet", text: "Crochet", done: false },
      { id: "nail-art", text: "Nail art", done: false },
      { id: "video-editing", text: "Video editing", done: false },
      { id: "more-flowers", text: "More flowers", done: false },
      { id: "snowboarding", text: "Snowboarding", done: false },
      { id: "scuba-diving", text: "Scuba diving", done: false },
    ],
  },
  {
    id: "travel",
    title: "Travel",
    emoji: "✈️",
    goals: [
      { id: "china", text: "China", done: false },
      { id: "tioman-malaysia", text: "Tioman, Malaysia", done: false },
      { id: "kashmir-india", text: "Kashmir, India", done: false },
    ],
  },
  {
    id: "relationships",
    title: "Relationships",
    emoji: "💛",
    goals: [
      { id: "talk-to-friends", text: "Talk to friends more", done: false },
      { id: "new-friendships", text: "Build new friendships", done: false },
      { id: "take-care-home", text: "Take care of home", done: false },
    ],
  },
  {
    id: "home-lifestyle",
    title: "Home & Lifestyle",
    emoji: "🏡",
    goals: [
      { id: "tidy-room", text: "Tidy room", done: false },
      { id: "art", text: "Art (?)", done: false },
    ],
  },
];

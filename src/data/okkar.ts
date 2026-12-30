import type { Category } from "./goals";

/** Okkar's default goals, in the same shape as goals.ts. */
export const okkarCategories: Category[] = [
  {
    id: "career",
    title: "Career",
    emoji: "💼",
    goals: [
      {
        id: "full-time-job",
        text: "A full-time job with good career prospects",
        done: false,
      },
      { id: "good-portfolio", text: "Good portfolio", done: false },
    ],
  },
  {
    id: "studies",
    title: "Studies",
    emoji: "📚",
    goals: [
      { id: "claude-certificate", text: "Claude AI certificate", done: false },
      { id: "aws", text: "AWS, if needed", done: false },
      { id: "mongodb-certificate", text: "MongoDB certificate", done: false },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    emoji: "🗣️",
    goals: [
      { id: "english", text: "English", done: false },
      { id: "chinese", text: "Chinese", done: false },
      { id: "public-speaking", text: "Public speaking", done: false },
      { id: "agent-training", text: "Agent training", done: false },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    emoji: "🛠️",
    goals: [
      {
        id: "showcase-projects",
        text: "5–6 good projects to showcase, starting from January",
        done: false,
      },
    ],
  },
  {
    id: "money",
    title: "Money",
    emoji: "💰",
    goals: [
      {
        id: "save-for-university",
        text: "Save money for uni",
        done: false,
      },
      { id: "invest", text: "Invest in good stocks", done: false },
      { id: "donate", text: "Donate more", done: false },
    ],
  },
  {
    id: "myat",
    title: "Myat's",
    emoji: "💍",
    goals: [{ id: "promise-ring", text: "Promise ring", done: false }],
  },
  {
    id: "health",
    title: "Health",
    emoji: "🌿",
    goals: [
      {
        id: "insurance",
        text: "Buy insurance for both of us if I get a job",
        done: false,
      },
      { id: "healthy-mind", text: "Healthy mind", done: false },
      { id: "fit-body", text: "Fit body", done: false },
    ],
  },
  {
    id: "personal-growth",
    title: "Personal Growth",
    emoji: "🌱",
    goals: [
      { id: "less-anger", text: "Less anger", done: false },
      { id: "more-peaceful", text: "More peaceful", done: false },
      { id: "daily-prayers", text: "Prayers daily", done: false },
    ],
  },
  {
    id: "fun-activities",
    title: "Fun & Activities",
    emoji: "🎮",
    goals: [
      {
        id: "poe-2",
        text: "POE 2: max level on at least 2 characters",
        done: false,
      },
      {
        id: "flowers-and-dates",
        text: "More flowers and dates for Myat",
        done: false,
      },
    ],
  },
  {
    id: "travel",
    title: "Travel",
    emoji: "✈️",
    goals: [
      { id: "china", text: "China", done: false },
      { id: "thailand", text: "Thailand", done: false },
    ],
  },
  {
    id: "relationships",
    title: "Relationships",
    emoji: "🤝",
    goals: [
      { id: "friends", text: "Friends, maybe (not sure lol)", done: false },
      { id: "talk-with-home", text: "Talk more with home", done: false },
    ],
  },
  {
    id: "home-lifestyle",
    title: "Home & Lifestyle",
    emoji: "🏠",
    goals: [
      {
        id: "tidy-and-iron",
        text: "Tidy home and iron clothes",
        done: false,
      },
    ],
  },
];

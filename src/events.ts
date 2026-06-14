export type EventCategory = "arts" | "food" | "outdoors" | "learning";

export interface CommunityEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string;
  location: string;
  description: string;
  capacity: number;
  registered: number;
}

export const events: CommunityEvent[] = [
  {
    id: "evt-101",
    title: "Garden Volunteer Morning",
    category: "outdoors",
    date: "2026-07-04",
    location: "Riverside Community Garden",
    description: "Help plant herbs, repair beds, and share gardening tips.",
    capacity: 40,
    registered: 28
  },
  {
    id: "evt-102",
    title: "Makers' Repair Cafe",
    category: "learning",
    date: "2026-06-22",
    location: "North Library",
    description: "Bring small appliances and learn how to repair them safely.",
    capacity: 30,
    registered: 18
  },
  {
    id: "evt-103",
    title: "Summer Street Food Walk",
    category: "food",
    date: "2026-08-09",
    location: "Old Market Square",
    description: "A guided tour of neighborhood food stalls and pop-ups.",
    capacity: 50,
    registered: 47
  },
  {
    id: "evt-104",
    title: "Sketching in the Park",
    category: "arts",
    date: "2026-05-16",
    location: "Oak Hill Park",
    description: "Beginner-friendly urban sketching with local artists.",
    capacity: 25,
    registered: 21
  }
];

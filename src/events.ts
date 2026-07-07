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
  seatsRemaining: number;
}

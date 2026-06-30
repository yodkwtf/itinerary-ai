export interface Activity {
  activity: string;
  place: string;
  description: string;
  estimated_cost: number;
}

export interface Accommodation {
  name: string;
  area: string;
  estimated_cost_per_night: number;
}

export interface Meal {
  meal: string;
  restaurant: string;
  cuisine: string;
  estimated_cost: number;
}

export interface DayPlan {
  day: number;
  date: string;
  morning: Activity;
  afternoon: Activity;
  evening: Activity;
  accommodation: Accommodation;
  meals: Meal[];
  tips: string;
}

export interface Itinerary {
  destination: string;
  num_days: number;
  total_estimated_cost: number;
  days: DayPlan[];
  packing_tips: string[];
  best_time_to_visit: string;
  local_transport: string;
}

export interface TripRequest {
  destination: string;
  start_date: string;
  end_date: string;
  group_type: string;
  vibe: string;
  daily_budget: number;
  dietary_preferences: string;
  num_days: number;
}

/** What we persist locally + send to the backend /save endpoint. */
export interface SavedTrip {
  id: string;
  createdAt: string; // ISO string
  request: TripRequest;
  itinerary: Itinerary;
}

export type StatusEvent = { type: 'status'; message: string };
export type ResultEvent = { type: 'result'; data: Itinerary };
export type StreamEvent = StatusEvent | ResultEvent;

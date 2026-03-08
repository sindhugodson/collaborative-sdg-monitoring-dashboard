export interface SDGGoal {
  id: number;
  name: string;
  color: string;
  description: string;
  icon: string;
}

export interface SDGData {
  id: number;
  country: string;
  year: number;
  goal_id: number;
  indicator: string;
  value: number;
}

export interface Contribution {
  id: number;
  name: string;
  email: string;
  goal: string;
  country: string;
  comment: string;
  created_at: string;
}

export interface DashboardStats {
  indicators: number;
  countries: number;
  contributions: number;
  globalProgress: number;
}

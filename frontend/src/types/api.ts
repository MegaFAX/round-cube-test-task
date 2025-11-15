export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
}

export interface User {
  id: string;
  username: string;
  role: string;
}

export interface Winner {
  username: string;
  score: number;
}

export interface Round {
  id: string;
  createdAt: string;
  startDate: string;
  endDate: string;
  totalTaps: number;
  totalScore: number;
  status: 'cooldown' | 'active' | 'finished';
  winner: Winner | null;
  myScore: number;
}

export interface TapResponse {
  taps: number;
  score: number;
}

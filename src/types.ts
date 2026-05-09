export type ActivityType = 
  | 'football' 
  | 'basketball' 
  | 'running' 
  | 'gym' 
  | 'coffee' 
  | 'boardgames' 
  | 'hiking' 
  | 'tennis' 
  | 'gaming' 
  | 'other';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  bio?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: string; // ISO String
  startTime: string; // "HH:mm"
  location: string;
  type: ActivityType;
  maxParticipants: number;
  currentParticipantCount: number;
  isPublic: boolean;
  creatorId: string;
  creatorName: string;
  createdAt: string;
}

export interface Registration {
  id: string;
  activityId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  status: 'going' | 'maybe' | 'not going';
  updatedAt: string;
}

export interface Message {
  id: string;
  activityId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  createdAt: string;
}

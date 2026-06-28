export type IssueStatus = 'PENDING' | 'VERIFYING' | 'VERIFIED' | 'PRIORITIZED' | 'COORDINATING' | 'RESOLVING' | 'RESOLVED' | 'REJECTED' | 'PREDICTED';

export type IssueCategory = 'POTHOLE' | 'WATER_LEAK' | 'WASTE' | 'LIGHTING' | 'HAZARD' | 'INFRASTRUCTURE' | 'OTHER' | 'ANOMALY';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface AgentAction {
  agentId: string;
  agentName: string;
  timestamp: string;
  action: string;
  details: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: GeoPoint;
  address?: string;
  status: IssueStatus;
  imageUrl?: string;
  reporterId: string;
  createdAt: string;
  updatedAt: string;
  verificationScore: number; // 0 to 1
  impactScore: number; // 0 to 100
  priorityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  agentLogs: AgentAction[];
  validationVotes: {
    up: number;
    down: number;
  };
  resourceDeployed?: {
    unitId: string;
    type: 'TRUCK' | 'TECHNICIAN' | 'DRONE';
    status: 'EN_ROUTE' | 'ON_SITE' | 'COMPLETED';
    eta?: string;
  };
  predictionConfidence?: number;
}

export interface CivicAgent {
  id: string;
  name: string;
  role: string;
  status: 'IDLE' | 'PROCESSING' | 'ACTIVE';
  lastActive: string;
  tasksCompleted: number;
  description: string;
}

export interface User {
  uid: string;
  displayName: string;
  email: string;
  reputation: number;
  points: number;
  level: number;
  rank: 'CITIZEN' | 'OBSERVER' | 'CONTRIBUTOR' | 'VANGUARD' | 'ARCHITECT';
  impactCreated: number; 
  achievements: {
    id: string;
    title: string;
    date: string;
  }[];
  participationHistory: {
    missionId: string;
    date: string;
    pointsEarned: number;
  }[];
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: 'VERIFY' | 'REPORT' | 'RESOLVE' | 'SURVEY';
  reward: number;
  location: GeoPoint;
  deadline?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'EXPIRED';
}

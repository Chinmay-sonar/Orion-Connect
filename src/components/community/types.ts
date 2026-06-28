import React from 'react';

export type ReportStatus = 'Verified' | 'Under Review' | 'Assigned' | 'Repair In Progress' | 'Quality Inspection' | 'Resolved' | 'High Priority' | 'PENDING' | 'CRITICAL';
export type ReportPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ReportCategory = 'utility' | 'infrastructure' | 'sanitation' | 'safety' | 'environment' | 'medical' | 'fire' | 'police' | 'animal';

export interface WorkflowStage {
  label: string;
  status: 'completed' | 'current' | 'pending';
  time?: string;
}

export interface AIAnalysis {
  severity: string;
  confidence: number;
  cause: string;
  impact: string;
  risk: string;
  radius: string;
  recommendation: string;
}

export interface CitizenUpdate {
  id: string;
  user: string;
  content: string;
  time: string;
  isAuthority?: boolean;
}

export interface Report {
  id: string;
  citizen: string;
  avatar?: string;
  image: string;
  title: string;
  location: string;
  coordinates: { lat: number, lng: number };
  time: string;
  status: ReportStatus;
  priority: ReportPriority;
  verificationCount: number;
  supporters: number;
  description?: string;
  evidence?: string[];
  aiSummary: string;
  aiAnalysis: AIAnalysis;
  estimatedResolution: string;
  category: ReportCategory;
  assignedDepartment: string;
  assignedOfficer: string;
  workflow: WorkflowStage[];
  updates: CitizenUpdate[];
  lastUpdate: string;
  timestamp: number;
  isPublic?: boolean;
  tag?: string;
  audioEvidence?: string | null;
}

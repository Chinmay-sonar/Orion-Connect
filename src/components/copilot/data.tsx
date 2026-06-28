import React from 'react';
import { 
  AlertCircle, 
  Droplets, 
  Trash2, 
  Lightbulb, 
  Flame, 
  Activity, 
  Shield, 
  UserRound, 
  Car, 
  Ban, 
  Dog, 
  Bus 
} from 'lucide-react';

export interface IssueCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  department: string;
}

export const CATEGORIES: IssueCategory[] = [
  { id: 'pothole', title: 'Road Damage', description: 'Potholes or surface cracks', icon: <AlertCircle className="w-5 h-5" />, department: 'Road Infrastructure' },
  { id: 'water', title: 'Water Leakage', description: 'Pipe bursts or drainage overflow', icon: <Droplets className="w-5 h-5" />, department: 'Water Supply' },
  { id: 'garbage', title: 'Garbage', description: 'Waste collection or dumping', icon: <Trash2 className="w-5 h-5" />, department: 'Sanitation' },
  { id: 'light', title: 'Street Light', description: 'Faulty or non-working lights', icon: <Lightbulb className="w-5 h-5" />, department: 'Electrical' },
  { id: 'fire', title: 'Fire', description: 'Emergency fire reports', icon: <Flame className="w-5 h-5" />, department: 'Fire Department' },
  { id: 'medical', title: 'Medical', description: 'Emergency health assistance', icon: <Activity className="w-5 h-5" />, department: 'Health Services' },
  { id: 'police', title: 'Police', description: 'Safety and security concerns', icon: <Shield className="w-5 h-5" />, department: 'Police Force' },
  { id: 'safety', title: 'Women Safety', description: 'Immediate safety assistance', icon: <UserRound className="w-5 h-5" />, department: 'Women Safety Cell' },
  { id: 'traffic', title: 'Traffic Issue', description: 'Congestion or signal failure', icon: <Car className="w-5 h-5" />, department: 'Traffic Police' },
  { id: 'dumping', title: 'Illegal Dumping', description: 'Unauthorized waste disposal', icon: <Ban className="w-5 h-5" />, department: 'Urban Oversight' },
  { id: 'animal', title: 'Animal Rescue', description: 'Strays or injured animals', icon: <Dog className="w-5 h-5" />, department: 'Animal Control' },
  { id: 'transport', title: 'Transport', description: 'Public transport delays/issues', icon: <Bus className="w-5 h-5" />, department: 'Municipal Transport' },
];

export interface EmergencyService {
  name: string;
  status: 'Online' | 'Ready' | 'Dispatching';
  phone: string;
  email: string;
  icon: React.ReactNode;
}

export const EMERGENCY_SERVICES: EmergencyService[] = [
  { name: 'Police', status: 'Online', phone: '100', email: 'police@vadodara.gov', icon: <Shield className="w-4 h-4" /> },
  { name: 'Fire', status: 'Ready', phone: '101', email: 'fire@vadodara.gov', icon: <Flame className="w-4 h-4" /> },
  { name: 'Ambulance', status: 'Online', phone: '108', email: 'health@vadodara.gov', icon: <Activity className="w-4 h-4" /> },
  { name: 'Women Helpline', status: 'Online', phone: '1091', email: 'womensafety@vadodara.gov', icon: <UserRound className="w-4 h-4" /> },
  { name: 'Electricity', status: 'Ready', phone: '19122', email: 'geeb@vadodara.gov', icon: <Lightbulb className="w-4 h-4" /> },
  { name: 'Water Dept', status: 'Online', phone: '1800-233-0222', email: 'water@vadodara.gov', icon: <Droplets className="w-4 h-4" /> },
];

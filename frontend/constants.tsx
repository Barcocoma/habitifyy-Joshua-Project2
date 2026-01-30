
import React from 'react';
import { 
  Activity, 
  Moon, 
  Footprints, 
  MapPin, 
  Scale, 
  Flame, 
  Bike, 
  Dumbbell, 
  Users 
} from 'lucide-react';

export const FITBIT_POPULAR = [
  { id: 'sleep', name: 'Sleep Duration', icon: <Moon className="w-5 h-5 text-blue-400" /> },
  { id: 'steps', name: 'Steps Count', icon: <Footprints className="w-5 h-5 text-blue-400" /> },
  { id: 'distance', name: 'Distance', icon: <MapPin className="w-5 h-5 text-blue-400" /> },
  { id: 'weight', name: 'Log Weight', icon: <Scale className="w-5 h-5 text-blue-400" /> },
  { id: 'energy', name: 'Energy Burned', icon: <Flame className="w-5 h-5 text-blue-400" /> },
];

export const FITBIT_OTHER = [
  'Accordion', 'Aerobic step', 'Aerobic, general', 'Aerobics', 'Airplane repair', 
  'Anishinaabe Jingle Dancing', 'Archery', 'Automobile body work'
];

export const STRAVA_POPULAR = [
  { id: 'run', name: 'Run', icon: <Activity className="w-5 h-5 text-orange-500" /> },
  { id: 'soccer', name: 'Soccer', icon: <Users className="w-5 h-5 text-orange-500" /> },
  { id: 'weight', name: 'Weight Training', icon: <Dumbbell className="w-5 h-5 text-orange-500" /> },
  { id: 'table_tennis', name: 'Table Tennis', icon: <Activity className="w-5 h-5 text-orange-500" /> },
  { id: 'stair', name: 'Stair Stepper', icon: <Activity className="w-5 h-5 text-orange-500" /> },
  { id: 'roller', name: 'Roller Ski', icon: <Bike className="w-5 h-5 text-orange-500" /> },
];

export const STRAVA_OTHER = [
  'Alpine Ski', 'Backcountry Ski', 'Badminton', 'Canoeing', 'Crossfit', 
  'E-Bike Ride', 'Elliptical', 'E-Mountain Bike Ride', 'Golf'
];

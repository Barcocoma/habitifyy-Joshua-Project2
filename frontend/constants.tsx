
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
  Users,
  Droplet,
  Book,
  Heart,
  Brain,
  Bed,
  GraduationCap,
  Briefcase,
  DollarSign,
  Users2,
  Home,
  Smartphone,
  Sparkles,
  Target,
  CheckSquare,
  Coffee,
  UtensilsCrossed,
  Dumbbell as DumbbellIcon,
  BrainCircuit,
  Moon as MoonIcon,
  BookOpen,
  Briefcase as BriefcaseIcon,
  Wallet,
  Heart as HeartIcon,
  Home as HomeIcon,
  PhoneOff,
  Sparkles as SparklesIcon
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

// Habit Template Interface
export interface HabitTemplate {
  id: string;
  name: string;
  category: string;
  icon: React.ReactNode;
  goalValue: number;
  goalUnit: string;
  goalFrequency: string;
  repeat: string;
  repeatSub: string;
  timeOfDay: string[];
  reminders: string[];
  area: string;
  checklist: string[];
  description?: string;
}

// Habit Templates organized by category
// Using a function to avoid JSX evaluation at module load time
export const getHabitTemplates = (): HabitTemplate[] => [
  // Stop Drinking / Reduce Alcohol
  {
    id: 'no-alcohol',
    name: 'No alcohol today',
    category: 'Addiction Recovery',
    icon: <Coffee className="w-5 h-5 text-red-400" />,
    goalValue: 0,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['18:00'],
    area: 'Health',
    checklist: ['Drink water instead of alcohol', 'Log cravings', 'Avoid bars/trigger places', 'Sleep before 11 PM', '5-minute breathing exercise', 'Reflect why you want to quit', "Save money you didn't spend on alcohol"]
  },
  {
    id: 'reduce-alcohol',
    name: 'Reduce Alcohol',
    category: 'Addiction Recovery',
    icon: <Coffee className="w-5 h-5 text-orange-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['18:00'],
    area: 'Health',
    checklist: ['Drink water instead', 'Log consumption', 'Avoid trigger places']
  },
  
  // Weight Loss
  {
    id: 'exercise-30min',
    name: 'Exercise 30 minutes',
    category: 'Weight Loss',
    icon: <Activity className="w-5 h-5 text-blue-400" />,
    goalValue: 30,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['07:00'],
    area: 'Health',
    checklist: ['Warm up', 'Main workout', 'Cool down']
  },
  {
    id: 'eat-vegetables',
    name: 'Eat vegetables',
    category: 'Weight Loss',
    icon: <UtensilsCrossed className="w-5 h-5 text-green-400" />,
    goalValue: 5,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['12:00', '18:00'],
    area: 'Health',
    checklist: []
  },
  {
    id: 'no-sugary-drinks',
    name: 'No sugary drinks',
    category: 'Weight Loss',
    icon: <Droplet className="w-5 h-5 text-blue-400" />,
    goalValue: 0,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['08:00'],
    area: 'Health',
    checklist: ['Drink water instead', 'Track alternatives']
  },
  {
    id: 'track-calories',
    name: 'Track calories',
    category: 'Weight Loss',
    icon: <Scale className="w-5 h-5 text-purple-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Evening'],
    reminders: ['09:00', '20:00'],
    area: 'Health',
    checklist: ['Log breakfast', 'Log lunch', 'Log dinner', 'Log snacks']
  },
  {
    id: 'drink-water-8glasses',
    name: 'Drink 8 glasses water',
    category: 'Weight Loss',
    icon: <Droplet className="w-5 h-5 text-blue-400" />,
    goalValue: 8,
    goalUnit: 'ml',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['08:00', '12:00', '18:00'],
    area: 'Health',
    checklist: []
  },
  {
    id: 'walk-10000-steps',
    name: 'Walk 10,000 steps',
    category: 'Weight Loss',
    icon: <Footprints className="w-5 h-5 text-green-400" />,
    goalValue: 10000,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon'],
    reminders: ['08:00'],
    area: 'Health',
    checklist: []
  },
  
  // Healthy Eating
  {
    id: 'eat-breakfast',
    name: 'Eat breakfast',
    category: 'Healthy Eating',
    icon: <UtensilsCrossed className="w-5 h-5 text-yellow-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['08:00'],
    area: 'Health',
    checklist: []
  },
  {
    id: 'balanced-meal',
    name: 'Balanced meal (protein + veggies)',
    category: 'Healthy Eating',
    icon: <UtensilsCrossed className="w-5 h-5 text-green-400" />,
    goalValue: 3,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['08:00', '12:00', '18:00'],
    area: 'Health',
    checklist: ['Include protein', 'Include vegetables', 'Portion control']
  },
  {
    id: 'no-fast-food',
    name: 'No fast food today',
    category: 'Healthy Eating',
    icon: <UtensilsCrossed className="w-5 h-5 text-red-400" />,
    goalValue: 0,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['12:00'],
    area: 'Health',
    checklist: ['Plan meals ahead', 'Cook at home']
  },
  {
    id: 'cook-at-home',
    name: 'Cook at home',
    category: 'Healthy Eating',
    icon: <HomeIcon className="w-5 h-5 text-orange-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['17:00'],
    area: 'Health',
    checklist: ['Plan recipe', 'Buy ingredients', 'Prepare meal']
  },
  
  // Fitness / Workout
  {
    id: 'morning-stretch',
    name: 'Morning stretch',
    category: 'Fitness',
    icon: <Activity className="w-5 h-5 text-blue-400" />,
    goalValue: 10,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['07:00'],
    area: 'Health',
    checklist: []
  },
  {
    id: 'cardio-workout',
    name: 'Cardio workout',
    category: 'Fitness',
    icon: <Activity className="w-5 h-5 text-red-400" />,
    goalValue: 30,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Weekdays',
    timeOfDay: ['Morning'],
    reminders: ['07:00'],
    area: 'Health',
    checklist: ['Warm up', 'Cardio session', 'Cool down']
  },
  {
    id: 'strength-training',
    name: 'Strength training',
    category: 'Fitness',
    icon: <DumbbellIcon className="w-5 h-5 text-purple-400" />,
    goalValue: 45,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Weekly',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['07:00'],
    area: 'Health',
    checklist: ['Warm up', 'Upper body', 'Lower body', 'Core', 'Cool down']
  },
  
  // Mental Health
  {
    id: 'meditate-10min',
    name: 'Meditate 10 minutes',
    category: 'Mental Health',
    icon: <Brain className="w-5 h-5 text-purple-400" />,
    goalValue: 10,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['07:00'],
    area: 'Personal',
    checklist: []
  },
  {
    id: 'journal-thoughts',
    name: 'Journal thoughts',
    category: 'Mental Health',
    icon: <Book className="w-5 h-5 text-blue-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['21:00'],
    area: 'Personal',
    checklist: []
  },
  {
    id: 'practice-gratitude',
    name: 'Practice gratitude',
    category: 'Mental Health',
    icon: <Heart className="w-5 h-5 text-pink-400" />,
    goalValue: 3,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Evening'],
    reminders: ['08:00', '20:00'],
    area: 'Personal',
    checklist: ['Write 3 things you\'re grateful for']
  },
  
  // Sleep Better
  {
    id: 'sleep-before-10pm',
    name: 'Sleep before 10 PM',
    category: 'Sleep',
    icon: <MoonIcon className="w-5 h-5 text-indigo-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['21:30'],
    area: 'Health',
    checklist: ['Phone off', 'Dark room', 'Relaxing routine']
  },
  {
    id: 'no-caffeine-after-2pm',
    name: 'No caffeine after 2 PM',
    category: 'Sleep',
    icon: <Coffee className="w-5 h-5 text-brown-400" />,
    goalValue: 0,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Afternoon', 'Evening'],
    reminders: ['14:00'],
    area: 'Health',
    checklist: []
  },
  
  // Study / Learning
  {
    id: 'study-1hour',
    name: 'Study 1 hour',
    category: 'Learning',
    icon: <GraduationCap className="w-5 h-5 text-blue-400" />,
    goalValue: 60,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Evening'],
    reminders: ['19:00'],
    area: 'Personal',
    checklist: ['Review notes', 'Practice problems', 'Summarize what you learned']
  },
  {
    id: 'read-5-pages',
    name: 'Read 5 pages',
    category: 'Learning',
    icon: <BookOpen className="w-5 h-5 text-green-400" />,
    goalValue: 5,
    goalUnit: 'pages',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['20:00'],
    area: 'Personal',
    checklist: []
  },
  
  // Productivity
  {
    id: 'plan-daily-tasks',
    name: 'Plan daily tasks',
    category: 'Productivity',
    icon: <CheckSquare className="w-5 h-5 text-blue-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['08:00'],
    area: 'Work',
    checklist: ['Set top 3 priorities', 'Review goals']
  },
  {
    id: 'pomodoro-session',
    name: 'Pomodoro session',
    category: 'Productivity',
    icon: <Target className="w-5 h-5 text-red-400" />,
    goalValue: 4,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Weekdays',
    timeOfDay: ['Morning', 'Afternoon'],
    reminders: ['09:00'],
    area: 'Work',
    checklist: []
  },
  
  // Finance / Money
  {
    id: 'track-expenses',
    name: 'Track expenses',
    category: 'Finance',
    icon: <DollarSign className="w-5 h-5 text-green-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['20:00'],
    area: 'Personal',
    checklist: ['Log all purchases', 'Review budget']
  },
  {
    id: 'save-money',
    name: 'Save money',
    category: 'Finance',
    icon: <Wallet className="w-5 h-5 text-green-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['20:00'],
    area: 'Personal',
    checklist: ['Transfer to savings', 'Review spending']
  },
  
  // Relationships
  {
    id: 'message-loved-one',
    name: 'Message a loved one',
    category: 'Relationships',
    icon: <HeartIcon className="w-5 h-5 text-pink-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Evening'],
    reminders: ['09:00', '19:00'],
    area: 'Personal',
    checklist: []
  },
  {
    id: 'call-family',
    name: 'Call family',
    category: 'Relationships',
    icon: <Users2 className="w-5 h-5 text-blue-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per week',
    repeat: 'Weekly',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['19:00'],
    area: 'Personal',
    checklist: []
  },
  
  // Digital Detox
  {
    id: 'no-phone-before-sleep',
    name: 'No phone before sleep',
    category: 'Digital Detox',
    icon: <PhoneOff className="w-5 h-5 text-blue-400" />,
    goalValue: 0,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['21:00'],
    area: 'Personal',
    checklist: ['Phone in another room', 'Read a book instead']
  },
  {
    id: 'social-media-limit',
    name: 'Social media limit',
    category: 'Digital Detox',
    icon: <Smartphone className="w-5 h-5 text-purple-400" />,
    goalValue: 30,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['09:00'],
    area: 'Personal',
    checklist: ['Set app timer', 'Track usage']
  },
  
  // Home / Organization
  {
    id: 'make-bed',
    name: 'Make bed',
    category: 'Home',
    icon: <HomeIcon className="w-5 h-5 text-blue-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['08:00'],
    area: 'Personal',
    checklist: []
  },
  {
    id: 'clean-room',
    name: 'Clean room',
    category: 'Home',
    icon: <SparklesIcon className="w-5 h-5 text-yellow-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per week',
    repeat: 'Weekly',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['09:00'],
    area: 'Personal',
    checklist: ['Organize items', 'Vacuum', 'Dust surfaces']
  },
  
  // Beginner Starter Templates
  {
    id: 'drink-water-daily',
    name: 'Drink water daily',
    category: 'Beginner',
    icon: <Droplet className="w-5 h-5 text-blue-400" />,
    goalValue: 8,
    goalUnit: 'ml',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning', 'Afternoon', 'Evening'],
    reminders: ['08:00', '12:00', '18:00'],
    area: 'Health',
    checklist: []
  },
  {
    id: 'walk-10-minutes',
    name: 'Walk 10 minutes',
    category: 'Beginner',
    icon: <Footprints className="w-5 h-5 text-green-400" />,
    goalValue: 10,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['08:00'],
    area: 'Health',
    checklist: []
  },
  {
    id: 'sleep-early',
    name: 'Sleep early',
    category: 'Beginner',
    icon: <MoonIcon className="w-5 h-5 text-indigo-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['22:00'],
    area: 'Health',
    checklist: ['Phone off', 'Relaxing routine']
  },
  {
    id: 'read-5-pages-daily',
    name: 'Read 5 pages daily',
    category: 'Beginner',
    icon: <BookOpen className="w-5 h-5 text-green-400" />,
    goalValue: 5,
    goalUnit: 'pages',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['20:00'],
    area: 'Personal',
    checklist: []
  },
  {
    id: 'write-journal',
    name: 'Write 1 sentence journal',
    category: 'Beginner',
    icon: <Book className="w-5 h-5 text-blue-400" />,
    goalValue: 1,
    goalUnit: 'times',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Evening'],
    reminders: ['21:00'],
    area: 'Personal',
    checklist: []
  },
  {
    id: 'stretch',
    name: 'Stretch',
    category: 'Beginner',
    icon: <Activity className="w-5 h-5 text-blue-400" />,
    goalValue: 5,
    goalUnit: 'minutes',
    goalFrequency: 'per day',
    repeat: 'Daily',
    repeatSub: 'Every Day',
    timeOfDay: ['Morning'],
    reminders: ['07:00'],
    area: 'Health',
    checklist: []
  }
];

// Cache the templates to avoid re-evaluating JSX
let _templatesCache: HabitTemplate[] | null = null;
export const HABIT_TEMPLATES = (): HabitTemplate[] => {
  if (!_templatesCache) {
    _templatesCache = getHabitTemplates();
  }
  return _templatesCache;
};

// Export as array for backward compatibility (lazy-loaded)
export const getHabitTemplatesArray = (): HabitTemplate[] => HABIT_TEMPLATES();

// Get templates by category
export const getTemplatesByCategory = (category?: string): HabitTemplate[] => {
  const templates = HABIT_TEMPLATES();
  if (!category) return templates;
  return templates.filter(t => t.category === category);
};

// Get popular templates (most common habits)
export const getPopularTemplates = (): HabitTemplate[] => {
  const templates = HABIT_TEMPLATES();
  return [
    templates.find(t => t.id === 'meditate-10min')!,
    templates.find(t => t.id === 'plan-daily-tasks')!,
    templates.find(t => t.id === 'drink-water-8glasses')!,
    templates.find(t => t.id === 'read-5-pages-daily')!,
    templates.find(t => t.id === 'cardio-workout')!,
  ].filter(Boolean);
};

// Export as constant for backward compatibility (lazy-loaded)
export const POPULAR_TEMPLATES = getPopularTemplates();

// Get quick suggestions based on habit name
export const getQuickSuggestions = (habitName: string): HabitTemplate[] => {
  const templates = HABIT_TEMPLATES();
  const lowerName = habitName.toLowerCase();
  const suggestions: HabitTemplate[] = [];
  
  if (lowerName.includes('walk') || lowerName.includes('step')) {
    suggestions.push(templates.find(t => t.id === 'walk-10-minutes')!);
    suggestions.push(templates.find(t => t.id === 'walk-10000-steps')!);
  }
  if (lowerName.includes('water') || lowerName.includes('drink')) {
    suggestions.push(templates.find(t => t.id === 'drink-water-daily')!);
    suggestions.push(templates.find(t => t.id === 'drink-water-8glasses')!);
  }
  if (lowerName.includes('read') || lowerName.includes('book')) {
    suggestions.push(templates.find(t => t.id === 'read-5-pages-daily')!);
    suggestions.push(templates.find(t => t.id === 'read-5-pages')!);
  }
  if (lowerName.includes('meal') || lowerName.includes('prep')) {
    suggestions.push(templates.find(t => t.id === 'cook-at-home')!);
  }
  
  return suggestions.filter(Boolean).slice(0, 4);
};

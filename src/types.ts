export type TabId = 'Today' | 'Deen' | 'Health' | 'Money' | 'Study';

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type PrayerStatus = '' | 'Jamaat' | 'On time' | 'Qaza' | 'Missed';

export type CalculationMethod = 'karachi' | 'mwl' | 'isna' | 'ummalqura' | 'egypt';

export type ListItem = string[];

export interface NizamConfig {
  city: string;
  lat: number;
  lon: number;
  calcMethod: CalculationMethod;
  asrHanafi: boolean;
  jam: string;
  j_Fajr?: string;
  j_Dhuhr?: string;
  j_Asr?: string;
  j_Maghrib?: string;
  j_Isha?: string;
  w: string;
  h: string;
  age: string;
  sex: 'm' | 'f';
  goal: string;
  start: string;
  subs: string;
  L?: Record<string, ListItem[]>;
  hide?: string[];
  lastBackup?: string;
  tasbihTarget?: number;
  tasbihPhrase?: string;
}

export interface FoodEntry {
  name: string;
  kcal: number;
}

export interface MoneyEntry {
  category: string;
  amount: number;
  note?: string;
}

export interface DayRecord {
  p: Partial<Record<PrayerName, PrayerStatus>>;
  q: number;
  food: FoodEntry[];
  money: MoneyEntry[];
  lec: Record<string, boolean>;
  n: Record<string, number>;
  done: Record<string, boolean>;
  tasbih?: number;
}

export interface UserDataStore {
  cfg: NizamConfig;
  months: Record<string, Record<string, DayRecord>>;
  updatedAt: number;
}

export interface LocalAccount {
  id: string;
  name: string;
  identifier: string; // email or username
  pinHash?: string; // optional SHA-256 hex digest
  createdAt: number;
  lastLoginAt: number;
}

export interface BackupPayload {
  app: 'nizam';
  version: 2;
  exportedAt: string;
  account: {
    id: string;
    name: string;
    identifier: string;
    createdAt: number;
  };
  data: UserDataStore;
}

export interface ExerciseDef {
  n: string;
  k: string;
  s: string;
  m: number;
  t: string;
}

export type PoseKey =
  | 'squat'
  | 'push'
  | 'plank'
  | 'crunch'
  | 'press'
  | 'row'
  | 'lunge'
  | 'run'
  | 'leg'
  | 'climb';

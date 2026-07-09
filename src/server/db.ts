import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Types representing database schemas
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  fullName: string;
  role: 'admin' | 'user';
  organization?: string;
  createdAt: string;
}

export interface SolarAssessment {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  panelBrand: string;
  panelModel: string;
  capacityWatts: number;
  quantity: number;
  purchaseYear: number;
  physicalCondition: 'excellent' | 'good' | 'fair' | 'poor' | 'damaged';
  voltageReading: number; // Volts
  currentReading: number; // Amps
  microcracks: boolean;
  discoloration: boolean;
  extremeWeatherExposure: boolean;
  
  // AI Generated Results
  estimatedRemainingLife: number; // Years
  recommendation: 'repair' | 'reuse' | 'refurbish' | 'recycle' | 'dispose';
  confidenceScore: number; // percentage
  circularScore: number; // 0 - 100
  carbonSavingsKg: number; // Kg of CO2 saved
  analysisExplanation: string;
  recommendedActionPlan: string[];
  materialsBreakdown: {
    glassKg: number;
    aluminumKg: number;
    siliconKg: number;
    copperKg: number;
    silverKg: number;
  };
  createdAt: string;
}

export interface RecyclingCenter {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  contactEmail: string;
  contactPhone: string;
  supportedMaterials: string[]; // e.g., ["Glass", "Silicon", "Aluminum", "Copper"]
  status: 'active' | 'inactive';
  capacityTonsPerYear: number;
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  assessments: SolarAssessment[];
  recyclingCenters: RecyclingCenter[];
  notifications: SystemNotification[];
}

const DB_FILE = path.join(process.cwd(), 'data', 'solarcycle_db.json');

// Ensure database directory and file exist
function initDatabaseFile(): DatabaseSchema {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content) as DatabaseSchema;
    } catch (e) {
      console.error('Error reading database file, resetting database:', e);
    }
  }

  // If DB file does not exist, initialize with rich seed data
  const defaultDb: DatabaseSchema = {
    users: [],
    assessments: [],
    recyclingCenters: [],
    notifications: []
  };

  // Seed Users
  const adminSalt = crypto.randomBytes(16).toString('hex');
  const adminHash = crypto.pbkdf2Sync('admin123', adminSalt, 1000, 64, 'sha512').toString('hex');
  
  const userSalt = crypto.randomBytes(16).toString('hex');
  const userHash = crypto.pbkdf2Sync('user123', userSalt, 1000, 64, 'sha512').toString('hex');

  defaultDb.users.push({
    id: 'usr_admin',
    email: 'admin@solarcycle.ai',
    passwordHash: adminHash,
    salt: adminSalt,
    fullName: 'Chief Sustainability Officer',
    role: 'admin',
    organization: 'SolarCycle AI Org',
    createdAt: new Date('2026-01-01').toISOString()
  });

  defaultDb.users.push({
    id: 'usr_demo',
    email: 'demo@solarcycle.ai',
    passwordHash: userHash,
    salt: userSalt,
    fullName: 'Jane Doe',
    role: 'user',
    organization: 'EcoHome Pro',
    createdAt: new Date('2026-02-15').toISOString()
  });

  // Seed Recycling Centers
  defaultDb.recyclingCenters.push({
    id: 'rc_1',
    name: 'Silicon Valley Solar Recycling Center',
    address: '4200 Solar Way, San Jose, CA 95134',
    latitude: 37.412,
    longitude: -121.932,
    contactEmail: 'sanjose@solarrecycle.org',
    contactPhone: '+1 (408) 555-0199',
    supportedMaterials: ['Glass', 'Aluminum', 'Silicon', 'Copper'],
    status: 'active',
    capacityTonsPerYear: 1500,
    createdAt: new Date('2026-01-10').toISOString()
  });

  defaultDb.recyclingCenters.push({
    id: 'rc_2',
    name: 'Tri-State PV Reclamation Hub',
    address: '100 Industrial Parkway, Newark, NJ 07105',
    latitude: 40.735,
    longitude: -74.172,
    contactEmail: 'eastcoast@pvreclamation.com',
    contactPhone: '+1 (973) 555-0144',
    supportedMaterials: ['Glass', 'Aluminum', 'Silver', 'Copper'],
    status: 'active',
    capacityTonsPerYear: 2400,
    createdAt: new Date('2026-02-01').toISOString()
  });

  defaultDb.recyclingCenters.push({
    id: 'rc_3',
    name: 'Apex Clean Energy Recycling Solutions',
    address: '8900 Wind-Solar Dr, Austin, TX 78744',
    latitude: 30.224,
    longitude: -97.743,
    contactEmail: 'contact@apexcleanrecycle.com',
    contactPhone: '+1 (512) 555-0121',
    supportedMaterials: ['Silicon', 'Aluminum', 'Glass'],
    status: 'active',
    capacityTonsPerYear: 800,
    createdAt: new Date('2026-03-05').toISOString()
  });

  defaultDb.recyclingCenters.push({
    id: 'rc_4',
    name: 'Phoenix Solar Circle Refurbishment',
    address: '555 Desert Sun Blvd, Phoenix, AZ 85040',
    latitude: 33.415,
    longitude: -112.012,
    contactEmail: 'phoenix@solarcircle.com',
    contactPhone: '+1 (602) 555-0187',
    supportedMaterials: ['Glass', 'Aluminum', 'Silicon', 'Copper', 'Silver'],
    status: 'active',
    capacityTonsPerYear: 1800,
    createdAt: new Date('2026-03-20').toISOString()
  });

  // Seed Assessments
  defaultDb.assessments.push({
    id: 'asm_1',
    userId: 'usr_demo',
    userEmail: 'demo@solarcycle.ai',
    userName: 'Jane Doe',
    panelBrand: 'SunPower',
    panelModel: 'Maxeon 3',
    capacityWatts: 400,
    quantity: 24,
    purchaseYear: 2016,
    physicalCondition: 'good',
    voltageReading: 62.4,
    currentReading: 5.8,
    microcracks: false,
    discoloration: true,
    extremeWeatherExposure: true,
    estimatedRemainingLife: 14.5,
    recommendation: 'reuse',
    confidenceScore: 92,
    circularScore: 88,
    carbonSavingsKg: 14500,
    analysisExplanation: 'The SunPower Maxeon 3 panel array shows minor solar cell encapsulation discoloration but outstanding structural integrity. The electrical tests indicate the voltage is operating at ~92% of the factory-rated maximum. Cell degradation is within nominal parameters with zero microcracks detected.',
    recommendedActionPlan: [
      'Clean panels thoroughly with demineralized water to resolve thermal spots and surface films.',
      'Check wiring insulation and junction box seals for water degradation.',
      'Recommend panel redistribution for community solar use or agricultural shading as tier-2 assets.'
    ],
    materialsBreakdown: {
      glassKg: 360,
      aluminumKg: 72,
      siliconKg: 28,
      copperKg: 9,
      silverKg: 1.2
    },
    createdAt: new Date('2026-05-12T10:30:00Z').toISOString()
  });

  defaultDb.assessments.push({
    id: 'asm_2',
    userId: 'usr_demo',
    userEmail: 'demo@solarcycle.ai',
    userName: 'Jane Doe',
    panelBrand: 'Canadian Solar',
    panelModel: 'Dymond CS6',
    capacityWatts: 320,
    quantity: 40,
    purchaseYear: 2012,
    physicalCondition: 'poor',
    voltageReading: 42.1,
    currentReading: 3.2,
    microcracks: true,
    discoloration: true,
    extremeWeatherExposure: true,
    estimatedRemainingLife: 2.1,
    recommendation: 'recycle',
    confidenceScore: 96,
    circularScore: 74,
    carbonSavingsKg: 21600,
    analysisExplanation: 'The Canadian Solar Dymond CS6 module array has completed its secondary functional lifecycle. Visual audits indicate significant gridline corrosion, microcracking across 35% of cells, and visual encapsulation yellowing. Electrical output is running at only 48% of the original factory rating, which poses a minor electrical hazard.',
    recommendedActionPlan: [
      'Decommission the panels carefully to preserve full material recycling yields.',
      'Contact the nearest recycling center (Silicon Valley Solar Recycling Center) to secure safe handling.',
      'Leverage aluminum and glass separation processes which reclaim 95%+ of bulk materials.'
    ],
    materialsBreakdown: {
      glassKg: 640,
      aluminumKg: 120,
      siliconKg: 44,
      copperKg: 16,
      silverKg: 1.8
    },
    createdAt: new Date('2026-06-04T14:15:00Z').toISOString()
  });

  // Seed notifications
  defaultDb.notifications.push({
    id: 'ntf_1',
    userId: 'usr_demo',
    title: 'AI Assessment Completed',
    message: 'Your assessment for Canadian Solar CS6 panels was processed successfully. Recommendation: Recycle.',
    read: false,
    createdAt: new Date('2026-06-04T14:15:10Z').toISOString()
  });

  defaultDb.notifications.push({
    id: 'ntf_2',
    userId: 'usr_demo',
    title: 'Welcome to SolarCycle AI!',
    message: 'Begin tracking your solar assets, calculate circular economic ratings, and locate verified panel recycling networks.',
    read: true,
    createdAt: new Date('2026-02-15T09:00:00Z').toISOString()
  });

  fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), 'utf-8');
  return defaultDb;
}

// In-Memory state loaded from / synchronized to file
let dbState: DatabaseSchema = initDatabaseFile();

function syncToDisk() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write database changes to disk:', err);
  }
}

export const db = {
  users: {
    findMany: () => dbState.users,
    findUnique: (predicate: (u: User) => boolean) => dbState.users.find(predicate),
    create: (user: Omit<User, 'id' | 'createdAt'>) => {
      const newUser: User = {
        ...user,
        id: `usr_${crypto.randomBytes(8).toString('hex')}`,
        createdAt: new Date().toISOString()
      };
      dbState.users.push(newUser);
      syncToDisk();
      return newUser;
    },
    update: (id: string, updates: Partial<User>) => {
      const idx = dbState.users.findIndex(u => u.id === id);
      if (idx !== -1) {
        dbState.users[idx] = { ...dbState.users[idx], ...updates };
        syncToDisk();
        return dbState.users[idx];
      }
      return null;
    }
  },

  assessments: {
    findMany: (predicate?: (a: SolarAssessment) => boolean) => {
      return predicate ? dbState.assessments.filter(predicate) : dbState.assessments;
    },
    findUnique: (predicate: (a: SolarAssessment) => boolean) => {
      return dbState.assessments.find(predicate);
    },
    create: (assessment: Omit<SolarAssessment, 'id' | 'createdAt'>) => {
      const newAssessment: SolarAssessment = {
        ...assessment,
        id: `asm_${crypto.randomBytes(8).toString('hex')}`,
        createdAt: new Date().toISOString()
      };
      dbState.assessments.push(newAssessment);
      syncToDisk();
      return newAssessment;
    },
    delete: (id: string) => {
      const len = dbState.assessments.length;
      dbState.assessments = dbState.assessments.filter(a => a.id !== id);
      if (dbState.assessments.length !== len) {
        syncToDisk();
        return true;
      }
      return false;
    }
  },

  recyclingCenters: {
    findMany: (predicate?: (r: RecyclingCenter) => boolean) => {
      return predicate ? dbState.recyclingCenters.filter(predicate) : dbState.recyclingCenters;
    },
    findUnique: (predicate: (r: RecyclingCenter) => boolean) => {
      return dbState.recyclingCenters.find(predicate);
    },
    create: (center: Omit<RecyclingCenter, 'id' | 'createdAt'>) => {
      const newCenter: RecyclingCenter = {
        ...center,
        id: `rc_${crypto.randomBytes(8).toString('hex')}`,
        createdAt: new Date().toISOString()
      };
      dbState.recyclingCenters.push(newCenter);
      syncToDisk();
      return newCenter;
    },
    update: (id: string, updates: Partial<RecyclingCenter>) => {
      const idx = dbState.recyclingCenters.findIndex(r => r.id === id);
      if (idx !== -1) {
        dbState.recyclingCenters[idx] = { ...dbState.recyclingCenters[idx], ...updates };
        syncToDisk();
        return dbState.recyclingCenters[idx];
      }
      return null;
    },
    delete: (id: string) => {
      const len = dbState.recyclingCenters.length;
      dbState.recyclingCenters = dbState.recyclingCenters.filter(r => r.id !== id);
      if (dbState.recyclingCenters.length !== len) {
        syncToDisk();
        return true;
      }
      return false;
    }
  },

  notifications: {
    findMany: (predicate?: (n: SystemNotification) => boolean) => {
      return predicate ? dbState.notifications.filter(predicate) : dbState.notifications;
    },
    create: (notification: Omit<SystemNotification, 'id' | 'createdAt'>) => {
      const newNtf: SystemNotification = {
        ...notification,
        id: `ntf_${crypto.randomBytes(8).toString('hex')}`,
        createdAt: new Date().toISOString()
      };
      dbState.notifications.push(newNtf);
      syncToDisk();
      return newNtf;
    },
    markAsRead: (id: string, userId: string) => {
      const idx = dbState.notifications.findIndex(n => n.id === id && n.userId === userId);
      if (idx !== -1) {
        dbState.notifications[idx].read = true;
        syncToDisk();
        return dbState.notifications[idx];
      }
      return null;
    }
  }
};

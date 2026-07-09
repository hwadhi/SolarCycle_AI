export interface User {
  id: string;
  email: string;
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
  voltageReading: number;
  currentReading: number;
  microcracks: boolean;
  discoloration: boolean;
  extremeWeatherExposure: boolean;
  
  // AI Generated Results
  estimatedRemainingLife: number;
  recommendation: 'repair' | 'reuse' | 'refurbish' | 'recycle' | 'dispose';
  confidenceScore: number;
  circularScore: number;
  carbonSavingsKg: number;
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
  supportedMaterials: string[];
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

export interface DashboardStats {
  counters: {
    totalAssessments: number;
    totalCapacityKw: number;
    totalPanelsCount: number;
    totalCarbonSavedKg: number;
    averageCircularScore: number;
  };
  distribution: {
    recycle: number;
    reuse: number;
    repair: number;
    refurbish: number;
    dispose: number;
  };
  reclaimedMaterials: {
    glassKg: number;
    aluminumKg: number;
    siliconKg: number;
    copperKg: number;
    silverKg: number;
  };
  timeline: Array<{
    month: string;
    count: number;
    carbonSaved: number;
  }>;
  adminSystemMetrics: {
    totalUsers: number;
    totalFacilities: number;
    systemStatus: string;
    databaseEngine: string;
  } | null;
}

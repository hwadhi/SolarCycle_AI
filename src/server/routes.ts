import { Router, Response } from 'express';
import { db, User, SolarAssessment, RecyclingCenter } from './db';
import { authenticateToken, requireAdmin, AuthRequest, hashPassword, verifyPassword, generateToken } from './auth';
import { analyzeSolarPanelAsset } from './gemini';

export const apiRouter = Router();

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

// Register a new user
apiRouter.post('/auth/register', (req, res) => {
  try {
    const { email, password, fullName, organization, role } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    const emailLower = email.toLowerCase().trim();
    const existingUser = db.users.findUnique(u => u.email.toLowerCase() === emailLower);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const { hash, salt } = hashPassword(password);
    const requestedRole = role === 'admin' ? 'admin' : 'user'; // Defaults to user

    const newUser = db.users.create({
      email: emailLower,
      passwordHash: hash,
      salt,
      fullName: fullName.trim(),
      organization: organization ? organization.trim() : undefined,
      role: requestedRole
    });

    // Generate token
    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName
    });

    // Create system notification
    db.notifications.create({
      userId: newUser.id,
      title: 'Welcome to SolarCycle AI!',
      message: `Account created successfully. Welcome, ${newUser.fullName}! Explore our Solar Panel Assessment Form and local Recycling Network.`,
      read: false
    });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        organization: newUser.organization,
        createdAt: newUser.createdAt
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
});

// Login user
apiRouter.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const emailLower = email.toLowerCase().trim();
    const user = db.users.findUnique(u => u.email.toLowerCase() === emailLower);

    if (!user || !verifyPassword(password, user.passwordHash, user.salt)) {
      return res.status(401).json({ error: 'Invalid email or password credentials' });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        organization: user.organization,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during authentication' });
  }
});

// Get current authenticated user
apiRouter.get('/auth/me', authenticateToken, (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = db.users.findUnique(u => u.id === req.user!.id);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        organization: user.organization,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Internal server error retrieving user details' });
  }
});


// ==========================================
// 2. ASSESSMENT ENDPOINTS
// ==========================================

// Create a new assessment (triggers Gemini AI analysis!)
apiRouter.post('/assessments', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const {
      panelBrand,
      panelModel,
      capacityWatts,
      quantity,
      purchaseYear,
      physicalCondition,
      voltageReading,
      currentReading,
      microcracks,
      discoloration,
      extremeWeatherExposure
    } = req.body;

    // Field validations
    if (!panelBrand || !panelModel || !capacityWatts || !quantity || !purchaseYear || !physicalCondition) {
      return res.status(400).json({ error: 'Missing core solar panel metadata fields' });
    }

    const pQty = parseInt(quantity, 10);
    const pCap = parseInt(capacityWatts, 10);
    const pYear = parseInt(purchaseYear, 10);
    const pVolt = parseFloat(voltageReading || 0);
    const pAmp = parseFloat(currentReading || 0);

    if (isNaN(pQty) || pQty <= 0) return res.status(400).json({ error: 'Quantity must be a positive integer' });
    if (isNaN(pCap) || pCap <= 0) return res.status(400).json({ error: 'Capacity must be a positive number' });
    if (isNaN(pYear) || pYear < 1980 || pYear > 2026) return res.status(400).json({ error: 'Invalid panel manufacture/purchase year' });

    // Run AI analysis (invokes Gemini or procedural fallback)
    const aiAnalysis = await analyzeSolarPanelAsset({
      panelBrand: panelBrand.trim(),
      panelModel: panelModel.trim(),
      capacityWatts: pCap,
      quantity: pQty,
      purchaseYear: pYear,
      physicalCondition,
      voltageReading: pVolt,
      currentReading: pAmp,
      microcracks: !!microcracks,
      discoloration: !!discoloration,
      extremeWeatherExposure: !!extremeWeatherExposure
    });

    // Save assessment to database
    const savedAssessment = db.assessments.create({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userName: req.user!.fullName,
      ...aiAnalysis
    });

    // Push notification to user
    db.notifications.create({
      userId: req.user!.id,
      title: 'Solar Assessment Finished',
      message: `Your solar asset assessment for ${savedAssessment.panelBrand} panels was analyzed successfully. Recommendation: ${savedAssessment.recommendation.toUpperCase()}.`,
      read: false
    });

    res.status(201).json(savedAssessment);
  } catch (err) {
    console.error('Error creating assessment:', err);
    res.status(500).json({ error: 'AI analysis or database operation failed' });
  }
});

// List user's assessments (or all assessments if user is admin)
apiRouter.get('/assessments', authenticateToken, (req: AuthRequest, res) => {
  try {
    let list: SolarAssessment[];
    if (req.user!.role === 'admin') {
      list = db.assessments.findMany();
    } else {
      list = db.assessments.findMany(a => a.userId === req.user!.id);
    }

    // Sort by latest created
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(list);
  } catch (err) {
    console.error('List assessments error:', err);
    res.status(500).json({ error: 'Failed to retrieve assessment history' });
  }
});

// Get a single assessment
apiRouter.get('/assessments/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const assessment = db.assessments.findUnique(a => a.id === req.params.id);
    if (!assessment) {
      return res.status(404).json({ error: 'Solar assessment not found' });
    }

    // Access control: must be owner or admin
    if (req.user!.role !== 'admin' && assessment.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Forbidden: Insufficient ownership permissions' });
    }

    res.json(assessment);
  } catch (err) {
    console.error('Get assessment details error:', err);
    res.status(500).json({ error: 'Failed to fetch assessment details' });
  }
});

// Delete an assessment
apiRouter.delete('/assessments/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const assessment = db.assessments.findUnique(a => a.id === req.params.id);
    if (!assessment) {
      return res.status(404).json({ error: 'Solar assessment not found' });
    }

    // Access control: must be owner or admin
    if (req.user!.role !== 'admin' && assessment.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Forbidden: Insufficient deletion permissions' });
    }

    db.assessments.delete(req.params.id);
    res.json({ success: true, message: 'Assessment deleted successfully' });
  } catch (err) {
    console.error('Delete assessment error:', err);
    res.status(500).json({ error: 'Failed to delete assessment' });
  }
});

// Get sustainability report equivalents and metadata for print formatting
apiRouter.get('/assessments/:id/report', authenticateToken, (req: AuthRequest, res) => {
  try {
    const assessment = db.assessments.findUnique(a => a.id === req.params.id);
    if (!assessment) {
      return res.status(404).json({ error: 'Solar assessment not found' });
    }

    // Access control: must be owner or admin
    if (req.user!.role !== 'admin' && assessment.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Forbidden: Access denied' });
    }

    // Calculate environmental equivalents
    const co2Kg = assessment.carbonSavingsKg;
    const treeYears = Math.round(co2Kg / 22); // 1 tree absorbs ~22kg of CO2 per year
    const gasolineGallons = Math.round(co2Kg / 8.887); // 1 gallon gasoline emits ~8.88kg CO2
    const homesPoweredYear = Math.round((co2Kg / 7000) * 10) / 10; // average house carbon output for energy is ~7 tons CO2 per year

    res.json({
      assessment,
      environmentalEquivalents: {
        treeYearsPlanted: treeYears,
        gasolineGallonsAvoided: gasolineGallons,
        homesPoweredForOneYear: homesPoweredYear
      },
      unitedNationsGoals: [
        {
          sdg: 'SDG 7: Affordable and Clean Energy',
          reason: 'Promotes high efficiency secondary use (reuse) and refurbishment of clean generation components, preventing energy wastage.'
        },
        {
          sdg: 'SDG 12: Responsible Consumption and Production',
          reason: 'Enforces circular material recovery loops for high-purity silicon, aluminum frames, and silver grids, keeping hazardous waste out of landfills.'
        },
        {
          sdg: 'SDG 13: Climate Action',
          reason: `Saves approximately ${co2Kg.toLocaleString()} kg of lifecycle carbon emissions, directly supporting global emissions reduction targets.`
        }
      ],
      certifiedCircularSassSponsor: 'SolarCycle AI Network Standards'
    });
  } catch (err) {
    console.error('Get report metadata error:', err);
    res.status(500).json({ error: 'Failed to compile sustainability report metadata' });
  }
});


// ==========================================
// 3. RECYCLING CENTERS ENDPOINTS (CRUD)
// ==========================================

// Get/search recycling centers with filters
apiRouter.get('/recycling-centers', (req, res) => {
  try {
    const { search, material, status } = req.query;

    let list = db.recyclingCenters.findMany();

    // 1. Text Search
    if (search) {
      const q = (search as string).toLowerCase().trim();
      list = list.filter(r => 
        r.name.toLowerCase().includes(q) || 
        r.address.toLowerCase().includes(q)
      );
    }

    // 2. Material Filter
    if (material) {
      const m = (material as string).toLowerCase().trim();
      list = list.filter(r => 
        r.supportedMaterials.some(sm => sm.toLowerCase() === m)
      );
    }

    // 3. Status Filter
    if (status) {
      const s = (status as string).toLowerCase().trim();
      list = list.filter(r => r.status.toLowerCase() === s);
    }

    res.json(list);
  } catch (err) {
    console.error('Get recycling centers error:', err);
    res.status(500).json({ error: 'Failed to retrieve recycling facilities' });
  }
});

// Add a recycling center (Admin only)
apiRouter.post('/recycling-centers', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
  try {
    const { name, address, latitude, longitude, contactEmail, contactPhone, supportedMaterials, capacityTonsPerYear } = req.body;

    if (!name || !address || !supportedMaterials || supportedMaterials.length === 0) {
      return res.status(400).json({ error: 'Center name, address, and supported materials are required' });
    }

    const lat = parseFloat(latitude || 0);
    const lng = parseFloat(longitude || 0);
    const cap = parseInt(capacityTonsPerYear || 500, 10);

    const newCenter = db.recyclingCenters.create({
      name: name.trim(),
      address: address.trim(),
      latitude: isNaN(lat) ? 0 : lat,
      longitude: isNaN(lng) ? 0 : lng,
      contactEmail: contactEmail ? contactEmail.trim() : 'contact@recycle.org',
      contactPhone: contactPhone ? contactPhone.trim() : '+1-555-0100',
      supportedMaterials: Array.isArray(supportedMaterials) ? supportedMaterials : [supportedMaterials],
      status: 'active',
      capacityTonsPerYear: isNaN(cap) ? 500 : cap
    });

    res.status(201).json(newCenter);
  } catch (err) {
    console.error('Create recycling center error:', err);
    res.status(500).json({ error: 'Failed to register recycling facility' });
  }
});

// Update a recycling center (Admin only)
apiRouter.put('/recycling-centers/:id', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
  try {
    const updates = req.body;
    
    // Convert numerical values if they exist
    if (updates.latitude !== undefined) updates.latitude = parseFloat(updates.latitude);
    if (updates.longitude !== undefined) updates.longitude = parseFloat(updates.longitude);
    if (updates.capacityTonsPerYear !== undefined) updates.capacityTonsPerYear = parseInt(updates.capacityTonsPerYear, 10);

    const updated = db.recyclingCenters.update(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Recycling center not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('Update recycling center error:', err);
    res.status(500).json({ error: 'Failed to update recycling facility' });
  }
});

// Delete a recycling center (Admin only)
apiRouter.delete('/recycling-centers/:id', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
  try {
    const success = db.recyclingCenters.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Recycling center not found' });
    }

    res.json({ success: true, message: 'Facility decommissioned successfully' });
  } catch (err) {
    console.error('Delete recycling center error:', err);
    res.status(500).json({ error: 'Failed to delete recycling facility' });
  }
});


// ==========================================
// 4. NOTIFICATIONS ENDPOINTS
// ==========================================

// Get user notifications
apiRouter.get('/notifications', authenticateToken, (req: AuthRequest, res) => {
  try {
    const list = db.notifications.findMany(n => n.userId === req.user!.id);
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(list);
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ error: 'Failed to retrieve notification center messages' });
  }
});

// Mark notification as read
apiRouter.post('/notifications/:id/read', authenticateToken, (req: AuthRequest, res) => {
  try {
    const updated = db.notifications.markAsRead(req.params.id, req.user!.id);
    if (!updated) {
      return res.status(404).json({ error: 'Notification message not found or unauthorized' });
    }
    res.json(updated);
  } catch (err) {
    console.error('Mark notification read error:', err);
    res.status(500).json({ error: 'Failed to update notification status' });
  }
});


// ==========================================
// 5. HIGH-LEVEL ANALYTICS & METRICS ENDPOINTS
// ==========================================

// Get multi-dimensional metrics for active dashboard
apiRouter.get('/stats', authenticateToken, (req: AuthRequest, res) => {
  try {
    const userRole = req.user!.role;
    const userId = req.user!.id;

    // Filter assessments by role ownership
    const assessments = userRole === 'admin' 
      ? db.assessments.findMany() 
      : db.assessments.findMany(a => a.userId === userId);

    const totalCount = assessments.length;

    // Precalculate KPI counters
    let totalCapacityKw = 0;
    let totalPanelsCount = 0;
    let totalCarbonSavedKg = 0;
    let accumulatedCircularScore = 0;

    let recycleCount = 0;
    let reuseCount = 0;
    let repairCount = 0;
    let refurbishCount = 0;

    // Materials breakdown sums
    const materialsSum = {
      glassKg: 0,
      aluminumKg: 0,
      siliconKg: 0,
      copperKg: 0,
      silverKg: 0
    };

    assessments.forEach(a => {
      totalCapacityKw += (a.capacityWatts * a.quantity) / 1000;
      totalPanelsCount += a.quantity;
      totalCarbonSavedKg += a.carbonSavingsKg;
      accumulatedCircularScore += a.circularScore;

      if (a.recommendation === 'recycle') recycleCount++;
      else if (a.recommendation === 'reuse') reuseCount++;
      else if (a.recommendation === 'repair') repairCount++;
      else if (a.recommendation === 'refurbish') refurbishCount++;

      if (a.materialsBreakdown) {
        materialsSum.glassKg += a.materialsBreakdown.glassKg || 0;
        materialsSum.aluminumKg += a.materialsBreakdown.aluminumKg || 0;
        materialsSum.siliconKg += a.materialsBreakdown.siliconKg || 0;
        materialsSum.copperKg += a.materialsBreakdown.copperKg || 0;
        materialsSum.silverKg += a.materialsBreakdown.silverKg || 0;
      }
    });

    const averageCircularScore = totalCount > 0 ? Math.round(accumulatedCircularScore / totalCount) : 0;

    // Create a 6-month historical timeline for charting
    // We generate actual data grouped by month
    const monthlyAssessments: Record<string, { month: string; count: number; carbonSaved: number }> = {};
    
    // Pre-populate last 6 calendar months
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mName = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      monthlyAssessments[mName] = { month: mName, count: 0, carbonSaved: 0 };
    }

    assessments.forEach(a => {
      const d = new Date(a.createdAt);
      const mName = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      if (monthlyAssessments[mName]) {
        monthlyAssessments[mName].count += 1;
        monthlyAssessments[mName].carbonSaved += a.carbonSavingsKg;
      }
    });

    const timelineData = Object.values(monthlyAssessments);

    res.json({
      counters: {
        totalAssessments: totalCount,
        totalCapacityKw: Math.round(totalCapacityKw * 10) / 10,
        totalPanelsCount,
        totalCarbonSavedKg,
        averageCircularScore
      },
      distribution: {
        recycle: recycleCount,
        reuse: reuseCount,
        repair: repairCount,
        refurbish: refurbishCount,
        dispose: totalCount - (recycleCount + reuseCount + repairCount + refurbishCount)
      },
      reclaimedMaterials: {
        glassKg: Math.round(materialsSum.glassKg * 10) / 10,
        aluminumKg: Math.round(materialsSum.aluminumKg * 10) / 10,
        siliconKg: Math.round(materialsSum.siliconKg * 10) / 10,
        copperKg: Math.round(materialsSum.copperKg * 10) / 10,
        silverKg: Math.round(materialsSum.silverKg * 100) / 100
      },
      timeline: timelineData,
      adminSystemMetrics: userRole === 'admin' ? {
        totalUsers: db.users.findMany().length,
        totalFacilities: db.recyclingCenters.findMany().length,
        systemStatus: 'healthy',
        databaseEngine: 'File-Based JSON'
      } : null
    });
  } catch (err) {
    console.error('Get high-level stats error:', err);
    res.status(500).json({ error: 'Failed to compile dashboard intelligence statistics' });
  }
});

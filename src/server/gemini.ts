import { GoogleGenAI } from '@google/genai';
import { SolarAssessment } from './db';

// Lazy initialize Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY' && key.trim() !== '') {
      try {
        aiClient = new GoogleGenAI({ apiKey: key });
      } catch (e) {
        console.error('Failed to initialize GoogleGenAI client:', e);
      }
    }
  }
  return aiClient;
}

// Procedural analysis fallback engine
export function runProceduralAssessment(input: {
  panelBrand: string;
  panelModel: string;
  capacityWatts: number;
  quantity: number;
  purchaseYear: number;
  physicalCondition: string;
  voltageReading: number;
  currentReading: number;
  microcracks: boolean;
  discoloration: boolean;
  extremeWeatherExposure: boolean;
}): Omit<SolarAssessment, 'id' | 'userId' | 'userEmail' | 'userName' | 'createdAt'> {
  const currentYear = 2026;
  const age = Math.max(0, currentYear - input.purchaseYear);
  const qty = Math.max(1, input.quantity);
  const cap = Math.max(100, input.capacityWatts);

  // 1. Material breakdown calculations (approximate weights for standard PV modules)
  // Average standard panel weight is ~19kg.
  const weightPerPanel = 19;
  const totalWeight = qty * weightPerPanel;

  const glassKg = Math.round(totalWeight * 0.75 * 10) / 10;
  const aluminumKg = Math.round(totalWeight * 0.10 * 10) / 10;
  const siliconKg = Math.round(totalWeight * 0.04 * 10) / 10;
  const copperKg = Math.round(totalWeight * 0.01 * 10) / 10;
  const silverKg = Math.round(totalWeight * 0.0015 * 100) / 100;

  // 2. Remaining Useful Life (RUL)
  const baseDesignLife = 25;
  let remainingLife = Math.max(0, baseDesignLife - age);

  // Condition multiplier
  let conditionMultiplier = 1.0;
  switch (input.physicalCondition) {
    case 'excellent': conditionMultiplier = 1.0; break;
    case 'good': conditionMultiplier = 0.85; break;
    case 'fair': conditionMultiplier = 0.65; break;
    case 'poor': conditionMultiplier = 0.35; break;
    case 'damaged': conditionMultiplier = 0.10; break;
  }
  remainingLife = remainingLife * conditionMultiplier;

  // Electrical efficiency degradation
  // Rated single panel power
  const singlePanelMaxPower = cap;
  const measuredPower = input.voltageReading * input.currentReading;
  const efficiencyRatio = measuredPower > 0 ? Math.min(1.2, measuredPower / singlePanelMaxPower) : 0.8;

  if (efficiencyRatio < 0.5) {
    remainingLife *= 0.4;
  } else if (efficiencyRatio < 0.75) {
    remainingLife *= 0.75;
  }

  // Deduct for structural anomalies
  if (input.microcracks) remainingLife -= 4.0;
  if (input.discoloration) remainingLife -= 1.5;
  if (input.extremeWeatherExposure) remainingLife -= 2.0;

  remainingLife = Math.round(Math.max(0, Math.min(30, remainingLife)) * 10) / 10;

  // 3. Recommendation Engine
  let recommendation: 'repair' | 'reuse' | 'refurbish' | 'recycle' | 'dispose' = 'recycle';
  let confidenceScore = 85;
  let circularScore = 50;

  // Decision logic
  if (input.physicalCondition === 'damaged' || remainingLife < 3 || efficiencyRatio < 0.45) {
    recommendation = 'recycle';
    confidenceScore = 95;
    circularScore = 70; // recycling center can reclaim materials
  } else if (input.physicalCondition === 'poor' || remainingLife < 8) {
    recommendation = 'refurbish';
    confidenceScore = 88;
    circularScore = 78;
  } else if (input.microcracks && efficiencyRatio >= 0.7) {
    recommendation = 'repair'; // microcracks could be stabilized, but mostly require repair
    confidenceScore = 80;
    circularScore = 84;
  } else if (input.discoloration && remainingLife >= 10) {
    recommendation = 'reuse'; // minor visual issues only
    confidenceScore = 90;
    circularScore = 92;
  } else {
    recommendation = 'reuse';
    confidenceScore = 94;
    circularScore = 95;
  }

  // Refine scores based on facts
  if (input.extremeWeatherExposure) circularScore -= 5;
  if (input.discoloration) circularScore -= 3;
  if (input.microcracks) circularScore -= 12;
  circularScore = Math.max(10, Math.min(100, circularScore));

  // 4. Carbon savings calculator
  // Reclaiming silicon and manufacturing avoids ~400kg CO2 per panel.
  // Continuing to generate solar energy saves ~350kg CO2/year per panel.
  const carbonSavingsKg = Math.round(qty * (400 + (remainingLife * 350)));

  // 5. Build dynamic professional texts
  let analysisExplanation = '';
  let recommendedActionPlan: string[] = [];

  if (recommendation === 'reuse') {
    analysisExplanation = `Excellent analysis outcome for the ${input.panelBrand} ${input.panelModel} solar installation. The modules show very low electrical degradation with an efficiency ratio of ${Math.round(efficiencyRatio * 100)}% of nameplate capacity. With a remaining useful life of approximately ${remainingLife} years, these modules represent a high-value asset suitable for continued primary generation or immediate secondary market redeployment.`;
    recommendedActionPlan = [
      'Conduct a specialized thermal imaging scan to detect bypass diode hot spots.',
      'Perform high-pressure cleaning using neutral demineralized water.',
      'Document historical generation logs to qualify the panels for secondary-market circular resale.',
      'Check structural mounting brackets and sealants for wind and water wear.'
    ];
  } else if (recommendation === 'repair') {
    analysisExplanation = `The modules show localized cell fractures or minor microcracking, but preserve an efficiency ratio of ${Math.round(efficiencyRatio * 100)}%. The structural integrity is fair, but localized hotspots are developing near the busbars. Active remedial electrical and mechanical maintenance is required to prevent rapid cascade failure.`;
    recommendedActionPlan = [
      'Examine junction box integrity and replace any degraded bypass diodes.',
      'Reseal micro-fractured glass with transparent weatherproof solar-grade polymers.',
      'Isolate highly degraded panels to prevent current mismatch drops across series strings.',
      'Schedule a physical support rail inspection to minimize vibration microcrack expansion.'
    ];
  } else if (recommendation === 'refurbish') {
    analysisExplanation = `The PV assets are entering late-lifecycle degradation. Power output is compromised at ${Math.round(efficiencyRatio * 100)}% capacity due to significant busbar corrosion and visual frame yellowing. Professional refurbishment—including backsheet replacement, junction box cleaning, and diode upgrades—can extend the operational life for agricultural or community secondary uses.`;
    recommendedActionPlan = [
      'Send panels to a certified PV refurbishment facility for chemical backsheet restoration.',
      'Replace older solder joints and upgrade junction boxes with modern Schottky diodes.',
      'Verify insulation resistance (megger test) to guarantee personnel safety on second-life grids.',
      'Repurpose refurbished units for low-voltage off-grid application profiles (e.g., solar water pumps).'
    ];
  } else {
    analysisExplanation = `The ${input.panelBrand} ${input.panelModel} modules have reached their economic and physical end-of-life, with an efficiency ratio of ${Math.round(efficiencyRatio * 100)}% and severe physical degradation. Grid-tied operation of these panels is highly discouraged due to electrical mismatch losses and potential thermal hot spot fire hazards. Recycling is the recommended circular path.`;
    recommendedActionPlan = [
      'Decommission the entire array and segregate panels from inverters and metallic mounting hardware.',
      'Prevent physical frame smash to preserve raw aluminum and glass separation purity.',
      'Transfer the decommissioned panels to a certified solar recycling facility.',
      'Reclaim high-purity glass, aluminum, silicon, and copper, which avoids 95%+ of the primary manufacturing extraction footprint.'
    ];
  }

  return {
    panelBrand: input.panelBrand,
    panelModel: input.panelModel,
    capacityWatts: cap,
    quantity: qty,
    purchaseYear: input.purchaseYear,
    physicalCondition: input.physicalCondition as any,
    voltageReading: input.voltageReading,
    currentReading: input.currentReading,
    microcracks: input.microcracks,
    discoloration: input.discoloration,
    extremeWeatherExposure: input.extremeWeatherExposure,
    estimatedRemainingLife: remainingLife,
    recommendation,
    confidenceScore,
    circularScore,
    carbonSavingsKg,
    analysisExplanation,
    recommendedActionPlan,
    materialsBreakdown: {
      glassKg,
      aluminumKg,
      siliconKg,
      copperKg,
      silverKg
    }
  };
}

// Full AI recommendation generator utilizing Gemini API
export async function analyzeSolarPanelAsset(input: {
  panelBrand: string;
  panelModel: string;
  capacityWatts: number;
  quantity: number;
  purchaseYear: number;
  physicalCondition: string;
  voltageReading: number;
  currentReading: number;
  microcracks: boolean;
  discoloration: boolean;
  extremeWeatherExposure: boolean;
}): Promise<Omit<SolarAssessment, 'id' | 'userId' | 'userEmail' | 'userName' | 'createdAt'>> {
  const proceduralResult = runProceduralAssessment(input);
  const client = getAiClient();

  if (!client) {
    console.log('Gemini API key is not configured or client initialization skipped. Using advanced procedural fallback.');
    return proceduralResult;
  }

  try {
    const prompt = `
      You are an expert Solar Asset Lifecycle Engineer and Sustainability Specialist. 
      Analyze the following solar panel asset configuration and output a highly professional, accurate, and structurally complete analysis in JSON format.

      ASSET DATA:
      - Brand: ${input.panelBrand}
      - Model: ${input.panelModel}
      - Capacity (Watts): ${input.capacityWatts} W
      - Quantity: ${input.quantity} panels
      - Purchase Year: ${input.purchaseYear} (Current Year is 2026)
      - Physical Condition: ${input.physicalCondition}
      - Tested Voltage: ${input.voltageReading} V (Single Module)
      - Tested Current: ${input.currentReading} A (Single Module)
      - Microcracks detected: ${input.microcracks ? 'YES' : 'NO'}
      - Cell gridline discoloration: ${input.discoloration ? 'YES' : 'NO'}
      - Extreme Weather (hail, high heat, snow) exposure: ${input.extremeWeatherExposure ? 'YES' : 'NO'}

      DIRECTIONS:
      1. Calculate the estimated remaining useful life (RUL) in years. (Standard design life is 25 years. Reduce based on age, poor physical condition, low voltage/current, microcracks, and discoloration).
      2. Choose the best circular economy recommendation out of: 'repair', 'reuse', 'refurbish', 'recycle', 'dispose'.
      3. Generate a confidence score (80-100%) and a circular economy rating score (0-100%).
      4. Estimate the Carbon Savings (in Kg of CO2) achieved by avoiding raw mining and manufacturing of replacement panels, as well as the carbon offset of their remaining lifetime.
      5. Provide an incredibly professional, detailed explanation of the analysis (3-4 sentences), and a highly actionable action plan (3-4 bullet items).
      6. Provide a detailed materials weight breakdown (Glass, Aluminum, Silicon, Copper, Silver in Kg) for this quantity of panels (assume typical standard panels weigh ~19kg, consisting of ~75% Glass, ~10% Aluminum frame, ~4% Silicon, ~1% Copper, ~0.15% Silver).

      YOUR OUTPUT MUST STRICTLY ADHERE TO THIS JSON FORMAT:
      {
        "estimatedRemainingLife": number,
        "recommendation": "repair" | "reuse" | "refurbish" | "recycle" | "dispose",
        "confidenceScore": number,
        "circularScore": number,
        "carbonSavingsKg": number,
        "analysisExplanation": "highly detailed string description",
        "recommendedActionPlan": ["action item 1", "action item 2", "action item 3"],
        "materialsBreakdown": {
          "glassKg": number,
          "aluminumKg": number,
          "siliconKg": number,
          "copperKg": number,
          "silverKg": number
        }
      }
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const responseText = response.text;
    if (responseText) {
      const result = JSON.parse(responseText.trim());
      
      // Validate structure matches expectations, otherwise use fallback fields
      return {
        panelBrand: input.panelBrand,
        panelModel: input.panelModel,
        capacityWatts: input.capacityWatts,
        quantity: input.quantity,
        purchaseYear: input.purchaseYear,
        physicalCondition: input.physicalCondition as any,
        voltageReading: input.voltageReading,
        currentReading: input.currentReading,
        microcracks: input.microcracks,
        discoloration: input.discoloration,
        extremeWeatherExposure: input.extremeWeatherExposure,
        estimatedRemainingLife: typeof result.estimatedRemainingLife === 'number' ? result.estimatedRemainingLife : proceduralResult.estimatedRemainingLife,
        recommendation: ['repair', 'reuse', 'refurbish', 'recycle', 'dispose'].includes(result.recommendation) ? result.recommendation : proceduralResult.recommendation,
        confidenceScore: typeof result.confidenceScore === 'number' ? result.confidenceScore : proceduralResult.confidenceScore,
        circularScore: typeof result.circularScore === 'number' ? result.circularScore : proceduralResult.circularScore,
        carbonSavingsKg: typeof result.carbonSavingsKg === 'number' ? result.carbonSavingsKg : proceduralResult.carbonSavingsKg,
        analysisExplanation: typeof result.analysisExplanation === 'string' ? result.analysisExplanation : proceduralResult.analysisExplanation,
        recommendedActionPlan: Array.isArray(result.recommendedActionPlan) ? result.recommendedActionPlan : proceduralResult.recommendedActionPlan,
        materialsBreakdown: result.materialsBreakdown && typeof result.materialsBreakdown.glassKg === 'number' ? result.materialsBreakdown : proceduralResult.materialsBreakdown
      };
    }
  } catch (err) {
    console.error('Error invoking Gemini API, rolling back to procedural engine:', err);
  }

  return proceduralResult;
}

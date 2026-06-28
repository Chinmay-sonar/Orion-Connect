/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Gemini Initialization
const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// --- Agent Swarm Definitions ---

// --- Helper for Gemini Response Parsing ---
function parseGeminiResponse(response: any) {
  try {
    const text = typeof response.text === 'function' ? response.text() : response.text;
    if (!text) return {};
    // Remove markdown code blocks if present
    const cleanText = text.replace(/```json\n?|```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error('Error parsing Gemini response:', error, response);
    return {};
  }
}

// --- Agent Swarm Definitions ---

/**
 * VISION AGENT: Analyzes images to detect infrastructure issues.
 */
async function analyzeIssueImage(base64Image: string) {
  const model = 'gemini-1.5-flash';
  const promptString = `
    You are the VANTAGE Detection Agent. Analyze this image for civic/infrastructure issues.
    Categories: POTHOLE, WATER_LEAK, WASTE, LIGHTING, HAZARD, INFRASTRUCTURE, OTHER.
    
    Return JSON format:
    {
      "category": "POTHOLE",
      "severity": "HIGH",
      "description": "Specific visual details about the issue.",
      "estimatedHazardLevel": 0.85,
      "labels": ["deep", "pavement", "residential"]
    }
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: promptString },
            { inlineData: { data: base64Image, mimeType: 'image/jpeg' } }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
      }
    });

    return parseGeminiResponse(response);
  } catch (error) {
    console.error('Vision Agent Error:', error);
    return { error: 'Detection pipeline failure', category: 'OTHER', severity: 'MEDIUM' };
  }
}

/**
 * PRIORITIZATION AGENT: Determines urgency based on description and category.
 */
async function prioritizeIssue(issueData: any) {
  const model = 'gemini-1.5-flash';
  const promptString = `
    You are the VANTAGE Architect Agent. Rank this civic issue for priority.
    Focus on risk to public safety and population density impact.
    
    Issue Data: ${JSON.stringify(issueData)}
    
    Return JSON:
    {
      "priority": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
      "impactScore": number (0-100),
      "reasoning": "Why this priority was assigned.",
      "recommendedAction": "Immediate repair" | "Schedule maintenance" | "Community warning"
    }
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [{ text: promptString }]
        }
      ],
      config: { responseMimeType: 'application/json' }
    });
    return parseGeminiResponse(response);
  } catch (error) {
    console.error('Architect Agent Error:', error);
    return { priority: 'MEDIUM', impactScore: 50 };
  }
}

/**
 * CATEGORIZATION AGENT: Categorizes issues into Infrastructure, Sanitation, Safety, etc.
 */
async function categorizeIssue(description: string) {
  const model = 'gemini-1.5-flash';
  const promptString = `
    You are the VANTAGE Categorization Agent. Analyze this civic issue description and assign the most appropriate category.
    Categories: Infrastructure, Sanitation, Safety, Utility, Transport, Environment, Other.
    
    Description: ${description}
    
    Return JSON:
    {
      "category": "Infrastructure",
      "tags": ["pothole", "road", "maintenance"],
      "confidence": 0.95
    }
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: promptString }] }],
      config: { responseMimeType: 'application/json' }
    });
    return parseGeminiResponse(response);
  } catch (error) {
    console.error('Categorization Agent Error:', error);
    return { category: 'Other', tags: [], confidence: 0 };
  }
}

// API routes go here FIRST
app.get("/api/health", (req, res) => {
  console.log('Health check requested');
  res.json({ status: "VANTAGE Core Online", agents: ["Detection", "Architect", "Sentinel", "Categorizer"] });
});

app.post("/api/categorize", async (req, res) => {
  console.log('Categorization requested');
  try {
    const { description } = req.body;
    const category = await categorizeIssue(description);
    console.log('Categorization completed:', category);
    res.json(category);
  } catch (error) {
    console.error('Categorization API Route Error:', error);
    res.status(500).json({ error: "Categorization pipeline failure" });
  }
});

app.post("/api/analyze-vision", async (req, res) => {
  console.log('Vision analysis requested');
  try {
    const { image } = req.body;
    if (!image) {
      console.warn('Analysis failed: No image provided');
      return res.status(400).json({ error: "Image redundant" });
    }
    const analysis = await analyzeIssueImage(image);
    console.log('Analysis completed:', analysis);
    res.json(analysis);
  } catch (error) {
    console.error('Vision API Route Error:', error);
    res.status(500).json({ error: "Internal sensor failure" });
  }
});

app.post("/api/prioritize", async (req, res) => {
  console.log('Prioritization requested');
  try {
    const { issue } = req.body;
    const rank = await prioritizeIssue(issue);
    console.log('Prioritization completed:', rank);
    res.json(rank);
  } catch (error) {
    console.error('Prioritization API Route Error:', error);
    res.status(500).json({ error: "Architect pipeline failure" });
  }
});

app.post("/api/assistant-chat", async (req, res) => {
  console.log('Assistant chat requested');
  try {
    const { message, history } = req.body;
    const model = 'gemini-1.5-flash';
    
    const chat = genAI.chats.create({
      model,
      config: {
        systemInstruction: "You are the Orion Civic Steward, an elegant, helpful AI assistant for Vadodara's Civic Operating System. Your goal is to help residents report infrastructure issues (potholes, leaks, lights, waste) and build community. Speak with professional warmth and precision. Use terms like 'tactical coordinates', 'restoration protocol', and 'civic intelligence'.",
      },
    });

    // In a real implementation with history, we would send the history first
    // For simplicity, we just send the latest message here
    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });
  } catch (error) {
    console.error('Assistant Chat Error:', error);
    res.status(500).json({ error: "Steward connection lost" });
  }
});

// --- Vite Middleware ---

async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    
    // SPA fallback for dev mode
    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      
      // Bypass fallback for API routes and files with extensions
      if (url.startsWith('/api') || path.extname(url)) {
        return next();
      }

      try {
        const fs = await import('fs');
        const indexHtml = path.resolve(process.cwd(), 'index.html');
        if (!fs.existsSync(indexHtml)) {
          return next();
        }
        let template = fs.readFileSync(indexHtml, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        console.error('Vite transform error:', e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled Server Error:', err);
    res.status(500).json({ error: 'Internal system fault', details: err?.message });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VANTAGE OS running on port ${PORT}`);
  });
}

setupVite();

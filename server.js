/**
 * FILE: server.js
 * PURPOSE: Node.js Express server that:
 *   1. Serves all static files (HTML, CSS, JS, images, components) from the project root.
 *   2. Provides GET /api/products endpoint — tries PHP first, falls back to hardcoded JSON.
 *   3. Applies CORS middleware for cross-origin requests.
 * IMPORTS/REQUIRES: express, cors, path, child_process (all Node built-ins or npm packages)
 * LINKED FROM: package.json (npm start script runs this file)
 * IMAGE REFERENCES: None
 */

'use strict';

const express = require('express');
const cors = require('cors');
const path = require('path');
const { exec } = require('child_process');
const fs = require('fs');

// ─────────────────────────────────────────
// APP SETUP
// ─────────────────────────────────────────
const app = express();
const SERVER_PORT = 3000;
const PROJECT_ROOT = __dirname;

// ─────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve all static files from the project root directory
// This covers: index.html, assets/, styles/, scripts/, components/
app.use(express.static(PROJECT_ROOT, {
  index: 'index.html',
  extensions: ['html'],
}));

// ─────────────────────────────────────────
// FALLBACK PRODUCT DATA
// Used when PHP is not available on the system
// ─────────────────────────────────────────
const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: 'Monster Original',
    tagline: 'Unleash the Beast',
    description: 'The original Monster Energy blend. A massive monster of an energy drink with a heavy-duty Monster kick. Packed with B vitamins, ginseng, and our legendary Monster Energy Blend — engineered to fuel your body and ignite your mind. This is where it all began.',
    color_accent: '#B5FF00',
    cta_label: 'Get Energized',
  },
  {
    id: 2,
    name: 'Monster Ultra',
    tagline: 'Zero Sugar. Full Monster.',
    description: 'Monster Ultra is light, crisp, and refreshing with zero sugar and only 10 calories. The same Monster kick you love, in a lighter package. The iconic silver can delivers a clean, crisp taste that hits different. For those who want the energy without the compromise.',
    color_accent: '#EFEFEF',
    cta_label: 'Go Ultra',
  },
  {
    id: 3,
    name: 'Monster Hydro',
    tagline: 'Still Water. Still Wild.',
    description: "Monster Hydro is a non-carbonated energy drink that combines the Monster Energy Blend with coconut water for superior hydration. Whether you're training hard, pushing limits, or just getting through the day — Hydro has your back with electrolytes and monster power.",
    color_accent: '#00CFFF',
    cta_label: 'Stay Hydrated',
  },
];

// ─────────────────────────────────────────
// API ROUTE: GET /api/products
// Attempts to execute the PHP file; falls back to hardcoded JSON
// ─────────────────────────────────────────
app.get('/api/products', (request, response) => {
  const phpFilePath = path.join(PROJECT_ROOT, 'api', 'products.php');

  // Check if PHP CLI is available
  const phpFileExists = fs.existsSync(phpFilePath);

  if (phpFileExists) {
    exec(`php "${phpFilePath}"`, { timeout: 5000 }, (execError, stdout, stderr) => {
      if (execError || stderr) {
        console.warn('[server.js] PHP execution failed, using fallback JSON:', execError?.message || stderr);
        return response.json(FALLBACK_PRODUCTS);
      }

      try {
        // Strip PHP headers (Content-Type line etc.) from stdout if present
        const jsonStartIndex = stdout.indexOf('[');
        const cleanJson = jsonStartIndex !== -1 ? stdout.slice(jsonStartIndex) : stdout;
        const parsedProducts = JSON.parse(cleanJson);

        response.setHeader('Content-Type', 'application/json');
        response.json(parsedProducts);
      } catch (parseError) {
        console.warn('[server.js] PHP output JSON parse failed, using fallback:', parseError.message);
        response.json(FALLBACK_PRODUCTS);
      }
    });
  } else {
    // PHP file not found, serve fallback directly
    console.info('[server.js] api/products.php not found, serving fallback JSON.');
    response.json(FALLBACK_PRODUCTS);
  }
});

// ─────────────────────────────────────────
// CATCH-ALL: Serve index.html for any unmatched routes
// (supports client-side routing if added later)
// ─────────────────────────────────────────
app.get('*', (request, response) => {
  response.sendFile(path.join(PROJECT_ROOT, 'index.html'));
});

// ─────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────
app.listen(SERVER_PORT, () => {
  console.log(`\n🟢 Monster Energy Site running at: http://localhost:${SERVER_PORT}`);
  console.log(`   Static files served from: ${PROJECT_ROOT}`);
  console.log(`   API endpoint: http://localhost:${SERVER_PORT}/api/products\n`);
});

module.exports = app;

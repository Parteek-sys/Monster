<?php
/**
 * FILE: api/products.php
 * PURPOSE: Returns Monster Energy product data as a JSON array.
 *          Serves three product objects, one per background color phase.
 *          Called by main.js via fetch('/api/products') on DOMContentLoaded.
 * IMPORTS: None (pure PHP endpoint)
 * LINKED FROM: scripts/main.js (fetch call), server.js (routes /api/products here)
 * IMAGE REFERENCES: None directly
 */

// Set required headers for JSON response
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Cache-Control: public, max-age=3600');

// Product data array — three products matching the three color phases
$products = [
  [
    'id'           => 1,
    'name'         => 'Monster Original',
    'tagline'      => 'Unleash the Beast',
    'description'  => 'The original Monster Energy blend. A massive monster of an energy drink with a heavy-duty Monster kick. Packed with B vitamins, ginseng, and our legendary Monster Energy Blend — engineered to fuel your body and ignite your mind. This is where it all began.',
    'color_accent' => '#B5FF00',
    'cta_label'    => 'Get Energized',
  ],
  [
    'id'           => 2,
    'name'         => 'Monster Ultra',
    'tagline'      => 'Zero Sugar. Full Monster.',
    'description'  => 'Monster Ultra is light, crisp, and refreshing with zero sugar and only 10 calories. The same Monster kick you love, in a lighter package. The iconic silver can delivers a clean, crisp taste that hits different. For those who want the energy without the compromise.',
    'color_accent' => '#EFEFEF',
    'cta_label'    => 'Go Ultra',
  ],
  [
    'id'           => 3,
    'name'         => 'Monster Hydro',
    'tagline'      => 'Still Water. Still Wild.',
    'description'  => 'Monster Hydro is a non-carbonated energy drink that combines the Monster Energy Blend with coconut water for superior hydration. Whether you\'re training hard, pushing limits, or just getting through the day — Hydro has your back with electrolytes and monster power.',
    'color_accent' => '#00CFFF',
    'cta_label'    => 'Stay Hydrated',
  ],
];

// Output JSON
echo json_encode($products, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>

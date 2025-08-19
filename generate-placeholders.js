// This script generates simple colored placeholder images for cocktails
// You'll need to replace these with actual cocktail images from the PDF

import { cocktails } from './src/cocktails.js';
import fs from 'fs';
import path from 'path';

const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
  '#FF9FF3', '#54A0FF', '#48DBFB', '#0ABDE3', '#C44569',
  '#F8B500', '#00D2D3', '#8B78E6', '#F97F51', '#25CCF7'
];

console.log('To add cocktail images:');
console.log('1. Extract images from the PDF manually');
console.log('2. Save each image as: public/images/cocktails/{cocktail-id}.jpg');
console.log('\nCocktail IDs:');

cocktails.forEach((cocktail, index) => {
  console.log(`- ${cocktail.id}.jpg (for ${cocktail.name})`);
});

console.log('\nAlso create a default.jpg for missing images');
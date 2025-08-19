import { cocktails } from './src/cocktails.js';
import fs from 'fs';
import path from 'path';

const imageDir = './public/images/cocktails';

// Map the pasted images to cocktail IDs based on their order
const imageFiles = [
  'Pasted image.png',
  'Pasted image (2).png',
  'Pasted image (3).png',
  'Pasted image (4).png',
  'Pasted image (5).png',
  'Pasted image (6).png',
  'Pasted image (7).png',
  'Pasted image (8).png',
  'Pasted image (9).png',
  'Pasted image (10).png',
  'Pasted image (11).png',
  'Pasted image (12).png',
  'Pasted image (13).png',
  'Pasted image (14).png',
  'Pasted image (15).png',
  'Pasted image (16).png',
  'Pasted image (17).png',
  'Pasted image (18).png',
  'Pasted image (19).png',
  'Pasted image (20).png',
  'Pasted image (21).png',
  'Pasted image (22).png',
  'Pasted image (23).png',
  'Pasted image (24).png',
  'Pasted image (25).png',
  'Pasted image (26).png',
  'Pasted image (27).png',
  'Pasted image (28).png',
  'Pasted image (29).png',
  'Pasted image (30).png',
  'Pasted image (31).png'
];

console.log(`Found ${cocktails.length} cocktails and ${imageFiles.length} images`);

if (cocktails.length !== imageFiles.length) {
  console.error(`Mismatch: ${cocktails.length} cocktails but ${imageFiles.length} images`);
  process.exit(1);
}

// Rename each image to match the cocktail ID
imageFiles.forEach((imageFile, index) => {
  const cocktail = cocktails[index];
  const oldPath = path.join(imageDir, imageFile);
  const newPath = path.join(imageDir, `${cocktail.id}.jpg`);
  
  if (fs.existsSync(oldPath)) {
    fs.renameSync(oldPath, newPath);
    console.log(`Renamed: ${imageFile} → ${cocktail.id}.jpg (${cocktail.name})`);
  } else {
    console.error(`File not found: ${oldPath}`);
  }
});

console.log('\nRenaming complete!');
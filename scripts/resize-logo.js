#!/usr/bin/env node

/**
 * Script to resize logo.png to 1024x1024px for app icons
 * Maintains aspect ratio and centers the logo on a transparent background
 */

const fs = require('fs');
const path = require('path');

const LOGO_PATH = path.join(__dirname, '../assets/images/logo.png');
const TARGET_SIZE = 1024;

// Check if sharp is available, otherwise use sips (macOS)
async function resizeLogo() {
  try {
    // Try to use sharp if available
    try {
      const sharp = require('sharp');
      
      console.log('Using sharp to resize logo...');
      
      // Get image metadata
      const metadata = await sharp(LOGO_PATH).metadata();
      console.log(`Current logo size: ${metadata.width}x${metadata.height}`);
      
      // Calculate dimensions to maintain aspect ratio
      const aspectRatio = metadata.width / metadata.height;
      let width, height;
      
      if (aspectRatio > 1) {
        // Wider than tall
        width = TARGET_SIZE;
        height = Math.round(TARGET_SIZE / aspectRatio);
      } else {
        // Taller than wide or square
        height = TARGET_SIZE;
        width = Math.round(TARGET_SIZE * aspectRatio);
      }
      
      console.log(`Resizing to: ${width}x${height} (centered on ${TARGET_SIZE}x${TARGET_SIZE} canvas)`);
      
      // Resize and center on transparent background
      await sharp(LOGO_PATH)
        .resize(width, height, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 } // Transparent
        })
        .extend({
          top: Math.floor((TARGET_SIZE - height) / 2),
          bottom: Math.ceil((TARGET_SIZE - height) / 2),
          left: Math.floor((TARGET_SIZE - width) / 2),
          right: Math.ceil((TARGET_SIZE - width) / 2),
          background: { r: 0, g: 0, b: 0, alpha: 0 } // Transparent
        })
        .toFile(LOGO_PATH);
      
      console.log(`✅ Logo resized successfully to ${TARGET_SIZE}x${TARGET_SIZE}px`);
      return;
    } catch (sharpError) {
      if (sharpError.code !== 'MODULE_NOT_FOUND') {
        throw sharpError;
      }
      console.log('sharp not found, trying sips (macOS)...');
    }
    
    // Fallback to sips (macOS built-in tool) with Python for transparency support
    const { execSync } = require('child_process');
    
    // Check if Python 3 is available
    try {
      execSync('python3 --version', { stdio: 'ignore' });
      
      console.log('Using Python + PIL for better transparency support...');
      
      // Create a Python script inline to resize with transparency
      const pythonScript = `
import sys
from PIL import Image

logo_path = "${LOGO_PATH.replace(/\\/g, '/')}"
target_size = ${TARGET_SIZE}

try:
    # Open the logo
    img = Image.open(logo_path)
    print(f"Current logo size: {img.width}x{img.height}")
    
    # Calculate new dimensions maintaining aspect ratio
    aspect_ratio = img.width / img.height
    if aspect_ratio > 1:
        new_width = target_size
        new_height = int(target_size / aspect_ratio)
    else:
        new_height = target_size
        new_width = int(target_size * aspect_ratio)
    
    print(f"Resizing to: {new_width}x{new_height} (centered on {target_size}x{target_size} canvas)")
    
    # Resize maintaining aspect ratio
    img_resized = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    # Create a new transparent canvas
    canvas = Image.new('RGBA', (target_size, target_size), (0, 0, 0, 0))
    
    # Calculate position to center the logo
    x_offset = (target_size - new_width) // 2
    y_offset = (target_size - new_height) // 2
    
    # Paste the resized logo onto the canvas
    canvas.paste(img_resized, (x_offset, y_offset), img_resized if img.mode == 'RGBA' else None)
    
    # Save the result
    canvas.save(logo_path, 'PNG')
    print(f"✅ Logo resized successfully to {target_size}x{target_size}px")
    
except Exception as e:
    print(f"Error: {e}", file=sys.stderr)
    sys.exit(1)
`;
      
      // Write Python script to temp file
      const pythonScriptPath = path.join(__dirname, '../scripts/resize_logo_temp.py');
      fs.writeFileSync(pythonScriptPath, pythonScript);
      
      // Run Python script
      execSync(`python3 "${pythonScriptPath}"`, { stdio: 'inherit' });
      
      // Clean up
      if (fs.existsSync(pythonScriptPath)) {
        fs.unlinkSync(pythonScriptPath);
      }
      
      return;
    } catch (pythonError) {
      console.log('Python not available or PIL not installed, trying sips...');
    }
    
    // Final fallback to sips (macOS built-in tool)
    const tempPath = path.join(__dirname, '../assets/images/logo_temp.png');
    
    // Get current dimensions
    const dimensions = execSync(`sips -g pixelWidth -g pixelHeight "${LOGO_PATH}"`, { encoding: 'utf8' });
    const widthMatch = dimensions.match(/pixelWidth: (\d+)/);
    const heightMatch = dimensions.match(/pixelHeight: (\d+)/);
    
    if (!widthMatch || !heightMatch) {
      throw new Error('Could not read logo dimensions');
    }
    
    const currentWidth = parseInt(widthMatch[1]);
    const currentHeight = parseInt(heightMatch[1]);
    
    console.log(`Current logo size: ${currentWidth}x${currentHeight}`);
    
    // Calculate new dimensions maintaining aspect ratio
    const aspectRatio = currentWidth / currentHeight;
    let newWidth, newHeight;
    
    if (aspectRatio > 1) {
      newWidth = TARGET_SIZE;
      newHeight = Math.round(TARGET_SIZE / aspectRatio);
    } else {
      newHeight = TARGET_SIZE;
      newWidth = Math.round(TARGET_SIZE * aspectRatio);
    }
    
    console.log(`Resizing to: ${newWidth}x${newHeight} (centered on ${TARGET_SIZE}x${TARGET_SIZE} canvas)`);
    
    // Resize the image
    execSync(`sips -z ${newHeight} ${newWidth} "${LOGO_PATH}" --out "${tempPath}"`);
    
    // Create a 1024x1024 canvas (sips will maintain transparency if present)
    // Note: sips doesn't easily support creating transparent backgrounds, 
    // but it will preserve transparency from the source
    execSync(`sips -z ${TARGET_SIZE} ${TARGET_SIZE} "${tempPath}" --out "${LOGO_PATH}"`);
    
    console.log('⚠️  Using sips - for perfect transparency support, install PIL: pip3 install Pillow');
    console.log(`✅ Logo resized to ${TARGET_SIZE}x${TARGET_SIZE}px`);
    
    // Clean up temp file
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    
  } catch (error) {
    console.error('❌ Error resizing logo:', error.message);
    console.error('\n💡 To get better results with transparency support:');
    console.error('   Option 1: npm install --save-dev sharp');
    console.error('   Option 2: pip3 install Pillow');
    process.exit(1);
  }
}

// Run the script
resizeLogo().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

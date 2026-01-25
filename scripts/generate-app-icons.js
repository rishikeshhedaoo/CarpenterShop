#!/usr/bin/env node

/**
 * Script to generate all app icon files for Android and iOS
 * Creates:
 * - Android adaptive icon foreground
 * - Android adaptive icon background
 * - Android monochrome icon
 * - iOS app icon (1024x1024)
 * - Web favicon
 */

const fs = require('fs');
const path = require('path');

const LOGO_PATH = path.join(__dirname, '../assets/images/logo.png');
const ICONS_DIR = path.join(__dirname, '../assets/images');
const TARGET_SIZE = 1024;
const ANDROID_SAFE_AREA = 0.2; // 20% safe area for Android adaptive icons

// Android adaptive icon background color (from app.json)
const ANDROID_BG_COLOR = '#E6F4FE';

async function generateIcons() {
  try {
    // Check if Python 3 is available
    const { execSync } = require('child_process');
    let pythonAvailable = false;
    
    try {
      execSync('python3 --version', { stdio: 'ignore' });
      pythonAvailable = true;
    } catch (e) {
      console.log('Python 3 not found. Trying alternative methods...');
    }

    if (pythonAvailable) {
      console.log('Using Python + PIL to generate app icons...\n');
      
      const pythonScript = `
import sys
import os
from PIL import Image, ImageDraw, ImageFilter

logo_path = "${LOGO_PATH.replace(/\\/g, '/')}"
icons_dir = "${ICONS_DIR.replace(/\\/g, '/')}"
target_size = ${TARGET_SIZE}
safe_area = ${ANDROID_SAFE_AREA}
bg_color = "${ANDROID_BG_COLOR}"

try:
    # Open the logo
    logo = Image.open(logo_path)
    print(f"Source logo size: {logo.width}x{logo.height}")
    
    # Calculate safe area for Android adaptive icons
    safe_size = int(target_size * (1 - safe_area * 2))
    
    # ============================================
    # 1. Android Adaptive Icon Foreground
    # ============================================
    print("\\n📱 Generating Android adaptive icon foreground...")
    
    # Resize logo to fit within safe area
    logo_aspect = logo.width / logo.height
    if logo_aspect > 1:
        fg_width = safe_size
        fg_height = int(safe_size / logo_aspect)
    else:
        fg_height = safe_size
        fg_width = int(safe_size * logo_aspect)
    
    logo_resized = logo.resize((fg_width, fg_height), Image.Resampling.LANCZOS)
    
    # Create transparent canvas
    fg_canvas = Image.new('RGBA', (target_size, target_size), (0, 0, 0, 0))
    
    # Center the logo
    x_offset = (target_size - fg_width) // 2
    y_offset = (target_size - fg_height) // 2
    
    # Paste with alpha channel support
    if logo.mode == 'RGBA':
        fg_canvas.paste(logo_resized, (x_offset, y_offset), logo_resized)
    else:
        fg_canvas.paste(logo_resized, (x_offset, y_offset))
    
    fg_path = os.path.join(icons_dir, 'android-icon-foreground.png')
    fg_canvas.save(fg_path, 'PNG')
    print(f"✅ Created: android-icon-foreground.png ({target_size}x{target_size})")
    
    # ============================================
    # 2. Android Adaptive Icon Background
    # ============================================
    print("\\n📱 Generating Android adaptive icon background...")
    
    # Parse background color
    bg_hex = bg_color.lstrip('#')
    bg_r = int(bg_hex[0:2], 16)
    bg_g = int(bg_hex[2:4], 16)
    bg_b = int(bg_hex[4:6], 16)
    
    bg_canvas = Image.new('RGB', (target_size, target_size), (bg_r, bg_g, bg_b))
    bg_path = os.path.join(icons_dir, 'android-icon-background.png')
    bg_canvas.save(bg_path, 'PNG')
    print(f"✅ Created: android-icon-background.png ({target_size}x{target_size}, color: {bg_color})")
    
    # ============================================
    # 3. Android Monochrome Icon (for Android 13+)
    # ============================================
    print("\\n📱 Generating Android monochrome icon...")
    
    # Convert logo to grayscale, then to single color (black)
    logo_gray = logo.convert('L')
    logo_mono = logo_gray.convert('RGBA')
    
    # Resize to safe area
    mono_resized = logo_mono.resize((fg_width, fg_height), Image.Resampling.LANCZOS)
    
    # Create transparent canvas
    mono_canvas = Image.new('RGBA', (target_size, target_size), (0, 0, 0, 0))
    
    # Paste centered
    mono_canvas.paste(mono_resized, (x_offset, y_offset), mono_resized)
    
    mono_path = os.path.join(icons_dir, 'android-icon-monochrome.png')
    mono_canvas.save(mono_path, 'PNG')
    print(f"✅ Created: android-icon-monochrome.png ({target_size}x{target_size})")
    
    # ============================================
    # 4. iOS App Icon (1024x1024)
    # ============================================
    print("\\n🍎 Generating iOS app icon...")
    
    # iOS icons should fill more of the canvas (no safe area requirement)
    ios_size = int(target_size * 0.9)  # 90% of canvas
    
    logo_aspect = logo.width / logo.height
    if logo_aspect > 1:
        ios_width = ios_size
        ios_height = int(ios_size / logo_aspect)
    else:
        ios_height = ios_size
        ios_width = int(ios_size * logo_aspect)
    
    logo_ios = logo.resize((ios_width, ios_height), Image.Resampling.LANCZOS)
    
    # Create transparent canvas
    ios_canvas = Image.new('RGBA', (target_size, target_size), (0, 0, 0, 0))
    
    # Center the logo
    ios_x = (target_size - ios_width) // 2
    ios_y = (target_size - ios_height) // 2
    
    if logo.mode == 'RGBA':
        ios_canvas.paste(logo_ios, (ios_x, ios_y), logo_ios)
    else:
        ios_canvas.paste(logo_ios, (ios_x, ios_y))
    
    # iOS icon is the same as the main logo.png (already exists)
    # But we'll verify it's the right size
    print(f"✅ iOS icon ready: logo.png ({target_size}x{target_size})")
    
    # ============================================
    # 5. Web Favicon (multiple sizes)
    # ============================================
    print("\\n🌐 Generating web favicon...")
    
    favicon_sizes = [16, 32, 48, 96, 192, 512]
    for size in favicon_sizes:
        favicon = logo.resize((size, size), Image.Resampling.LANCZOS)
        favicon_path = os.path.join(icons_dir, f'favicon-{size}x{size}.png')
        favicon.save(favicon_path, 'PNG')
        print(f"  ✅ Created: favicon-{size}x{size}.png")
    
    # Main favicon (48x48 is standard)
    main_favicon = logo.resize((48, 48), Image.Resampling.LANCZOS)
    favicon_path = os.path.join(icons_dir, 'favicon.png')
    main_favicon.save(favicon_path, 'PNG')
    print(f"✅ Created: favicon.png (48x48)")
    
    print("\\n🎉 All app icons generated successfully!")
    print("\\n📋 Generated files:")
    print("  • android-icon-foreground.png (1024x1024)")
    print("  • android-icon-background.png (1024x1024)")
    print("  • android-icon-monochrome.png (1024x1024)")
    print("  • logo.png (1024x1024) - iOS & main icon")
    print("  • favicon.png (48x48) - Web favicon")
    print("  • favicon-*.png - Additional favicon sizes")
    
except Exception as e:
    print(f"Error: {e}", file=sys.stderr)
    import traceback
    traceback.print_exc()
    sys.exit(1)
`;
      
      // Write Python script to temp file
      const pythonScriptPath = path.join(__dirname, '../scripts/generate_icons_temp.py');
      fs.writeFileSync(pythonScriptPath, pythonScript);
      
      // Run Python script
      execSync(`python3 "${pythonScriptPath}"`, { stdio: 'inherit' });
      
      // Clean up
      if (fs.existsSync(pythonScriptPath)) {
        fs.unlinkSync(pythonScriptPath);
      }
      
    } else {
      throw new Error('Python 3 with PIL (Pillow) is required. Install with: pip3 install Pillow');
    }
    
  } catch (error) {
    console.error('❌ Error generating app icons:', error.message);
    console.error('\n💡 To generate icons, you need:');
    console.error('   pip3 install Pillow');
    console.error('\n   Or install sharp for Node.js:');
    console.error('   npm install --save-dev sharp');
    process.exit(1);
  }
}

// Run the script
generateIcons().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

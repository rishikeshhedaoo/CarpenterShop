# Fix EAS Project Slug Mismatch

## Problem
The EAS project was created with slug "Carpentershop" but your app.json now uses "KshitijEnterprises".

## Solution Options

### Option 1: Update EAS Project Slug (Recommended)
1. Go to https://expo.dev and log in
2. Navigate to your project (ID: a46609db-2240-46a7-826b-c4d5b406e560)
3. Update the project slug to "KshitijEnterprises" in the project settings
4. Or run this command when you have network access:
   ```bash
   npm run eas:init
   ```

### Option 2: Temporarily Match the Slug
If you need to build immediately, temporarily change the slug in `app.json`:
- Change `"slug": "KshitijEnterprises"` to `"slug": "Carpentershop"`
- Build your app
- Then update the EAS project slug later via the dashboard

### Option 3: Create New EAS Project
If you want to start fresh:
```bash
# Remove the projectId from app.json temporarily
# Then run:
npx eas init
# Follow prompts to create a new project with slug "KshitijEnterprises"
```

## Current Configuration
- EAS Project ID: `a46609db-2240-46a7-826b-c4d5b406e560`
- Current slug in app.json: `KshitijEnterprises`
- EAS project slug: `Carpentershop` (needs updating)

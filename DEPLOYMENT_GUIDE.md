# Next.js Port Deployment Guide

## Overview

This Next.js application includes a feature to build and deploy itself to a different port (3030) with a single button click.

## How It Works

1. **Current Setup**: The development server runs on port 3000 (default Next.js dev port)
2. **Deployment Process**: When you click the "Deploy to Port 3030" button:
   - The application builds itself (`npm run build`)
   - Copies the build files to a new folder called `deployed-3030`
   - Installs production dependencies
   - Starts a production server on port 3030

## Usage

### Step 1: Start Development Server
```bash
npm run dev
```

### Step 2: Access the Application
Open your browser and go to: `http://localhost:3000`

### Step 3: Deploy to Port 3030
Click the **"Deploy to Port 3030"** button on the home page.

The process will take a few moments (usually 30-60 seconds) and will:
- Build the Next.js application
- Create a separate deployment folder
- Start the server on port 3030

### Step 4: Access the Deployed Version
Once deployment is complete, you can access the production build at: `http://localhost:3030`

## Technical Details

### Files Created
- `deployed-3030/` - Folder containing the deployed build
- `deployed-3030/server-3030.log` - Server logs for the port 3030 instance

### API Route
The deployment logic is handled by the API route at:
`src/app/api/deploy-new-port/route.ts`

### Process Flow
1. Build Next.js project
2. Copy `.next` build folder
3. Copy `package.json`, `package-lock.json`, `next.config.ts`
4. Copy `public` folder (if exists)
5. Install production dependencies
6. Start server with `PORT=3030 npm start`

## Stopping the Port 3030 Server

To stop the server running on port 3030:

### Windows:
```powershell
# Find the process
netstat -ano | findstr :3030

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Linux/Mac:
```bash
lsof -ti:3030 | xargs kill
```

## Notes

- The development server (port 3000) and production server (port 3030) can run simultaneously
- Each deployment creates a fresh build, so changes made after deployment won't appear on port 3030 until you deploy again
- The deployed version is a production build, which is optimized and faster than the development version

## Troubleshooting

### Port Already in Use
If port 3030 is already in use, stop the existing process using the commands above.

### Build Errors
Check the console in your browser's developer tools for detailed error messages.

### Permission Issues
On Windows, you may need to run your terminal as Administrator for certain operations.

## Clean Up

To remove the deployed version:
```bash
# Windows
rmdir /s /q deployed-3030

# Linux/Mac
rm -rf deployed-3030
```


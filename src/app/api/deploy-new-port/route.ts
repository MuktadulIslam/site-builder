// src/app/api/deploy-new-port/route.ts

import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

async function copyDirectory(src: string, dest: string) {
  await fs.promises.mkdir(dest, { recursive: true });
  
  const entries = await fs.promises.readdir(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath);
    } else {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

export async function POST() {
  try {
    const projectRoot = process.cwd();
    const deployFolder = path.join(projectRoot, 'deployed-3030');
    
    console.log('Starting build process...');
    
    // Step 1: Build the Next.js project
    console.log('Building Next.js project...');
    // Set NODE_ENV to production for the build
    const buildEnv = {
      ...process.env,
      NODE_ENV: 'production' as 'production'
    };
    await execAsync('npm run build', { 
      cwd: projectRoot,
      env: buildEnv as NodeJS.ProcessEnv
    });
    
    // Step 2: Create deploy folder if it doesn't exist
    console.log('Creating deploy folder...');
    if (fs.existsSync(deployFolder)) {
      await fs.promises.rm(deployFolder, { recursive: true, force: true });
    }
    await fs.promises.mkdir(deployFolder, { recursive: true });
    
    // Step 3: Copy necessary files
    console.log('Copying build files...');
    
    // Copy .next folder
    const nextBuildPath = path.join(projectRoot, '.next');
    const nextDeployPath = path.join(deployFolder, '.next');
    await copyDirectory(nextBuildPath, nextDeployPath);
    
    // Copy package.json
    await fs.promises.copyFile(
      path.join(projectRoot, 'package.json'),
      path.join(deployFolder, 'package.json')
    );
    
    // Copy package-lock.json
    await fs.promises.copyFile(
      path.join(projectRoot, 'package-lock.json'),
      path.join(deployFolder, 'package-lock.json')
    );
    
    // Copy next.config.ts
    if (fs.existsSync(path.join(projectRoot, 'next.config.ts'))) {
      await fs.promises.copyFile(
        path.join(projectRoot, 'next.config.ts'),
        path.join(deployFolder, 'next.config.ts')
      );
    }
    
    // Copy public folder if it exists
    const publicPath = path.join(projectRoot, 'public');
    if (fs.existsSync(publicPath)) {
      const publicDeployPath = path.join(deployFolder, 'public');
      await copyDirectory(publicPath, publicDeployPath);
    }
    
    // Step 4: Install dependencies in the new folder
    console.log('Installing dependencies...');
    await execAsync('npm install --omit=dev', { cwd: deployFolder });
    
    // Step 5: Start the server on port 3030
    console.log('Starting server on port 3030...');
    
    // Use Windows-compatible command to start in background
    const startCommand = process.platform === 'win32'
      ? `start /B cmd /C "set PORT=3030 && npm start > server-3030.log 2>&1"`
      : `PORT=3030 npm start > server-3030.log 2>&1 &`;
    
    exec(startCommand, { cwd: deployFolder }, (error) => {
      if (error) {
        console.error('Error starting server:', error);
      } else {
        console.log('Server started successfully on port 3030');
      }
    });
    
    return NextResponse.json({
      success: true,
      message: 'Build completed and server started on port 3030',
      deployFolder: deployFolder
    });
    
  } catch (error) {
    console.error('Error during deployment:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}


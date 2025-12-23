#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

const AGENT_DIR = path.join(os.homedir(), '.pi', 'agent');
const PACKAGE_DIR = path.dirname(__dirname);
const COMPONENTS = ['hooks', 'tools', 'agents', 'commands'];

// Ensure ~/.pi/agent exists
fs.mkdirSync(AGENT_DIR, { recursive: true });

for (const component of COMPONENTS) {
  const source = path.join(PACKAGE_DIR, component);
  const target = path.join(AGENT_DIR, component);
  
  // Skip if source doesn't exist
  if (!fs.existsSync(source)) {
    console.log(`Skipping ${component} (not found in package)`);
    continue;
  }
  
  // Check if target exists
  let targetExists = false;
  let isSymlink = false;
  try {
    const stat = fs.lstatSync(target);
    targetExists = true;
    isSymlink = stat.isSymbolicLink();
  } catch (e) {
    // Doesn't exist
  }
  
  if (targetExists) {
    if (isSymlink) {
      // Remove existing symlink
      fs.unlinkSync(target);
    } else {
      // Backup existing directory
      const backupPath = `${target}.backup.${Date.now()}`;
      fs.renameSync(target, backupPath);
      console.log(`Backed up existing ${component} to ${path.basename(backupPath)}`);
    }
  }
  
  // Create symlink
  fs.symlinkSync(source, target, 'dir');
  console.log(`Linked ${component} -> ${target}`);
}

console.log('\n@vtemian/pi-config installed successfully!');
console.log('Run `pi` to start using your enhanced workflow.');

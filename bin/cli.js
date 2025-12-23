#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

const AGENT_DIR = path.join(os.homedir(), '.pi', 'agent');
const PACKAGE_DIR = path.dirname(__dirname);
const COMPONENTS = ['hooks', 'tools', 'agents', 'commands'];

const command = process.argv[2];

function install() {
  require('./install.js');
}

function uninstall() {
  let removed = 0;
  for (const component of COMPONENTS) {
    const target = path.join(AGENT_DIR, component);
    
    try {
      const stat = fs.lstatSync(target);
      if (stat.isSymbolicLink()) {
        const linkTarget = fs.readlinkSync(target);
        // Check if it points to our package
        if (linkTarget.startsWith(PACKAGE_DIR) || linkTarget.includes('pi-config')) {
          fs.unlinkSync(target);
          console.log(`Removed ${component} symlink`);
          removed++;
        } else {
          console.log(`Skipped ${component} (not managed by pi-config)`);
        }
      } else {
        console.log(`Skipped ${component} (not a symlink)`);
      }
    } catch (e) {
      // Doesn't exist
    }
  }
  
  if (removed > 0) {
    console.log(`\n@vtemian/pi-config uninstalled (${removed} components removed).`);
  } else {
    console.log('\nNothing to uninstall.');
  }
}

function status() {
  console.log('@vtemian/pi-config status:\n');
  
  for (const component of COMPONENTS) {
    const target = path.join(AGENT_DIR, component);
    const source = path.join(PACKAGE_DIR, component);
    
    let status = '';
    try {
      const stat = fs.lstatSync(target);
      if (stat.isSymbolicLink()) {
        const linkTarget = fs.readlinkSync(target);
        const isOurs = linkTarget.startsWith(PACKAGE_DIR) || linkTarget.includes('pi-config');
        status = isOurs ? `✓ linked -> ${linkTarget}` : `⚠ linked (other) -> ${linkTarget}`;
      } else if (stat.isDirectory()) {
        status = '⚠ directory exists (not symlink)';
      }
    } catch (e) {
      status = '✗ not installed';
    }
    
    // Check if we have this component
    const hasSource = fs.existsSync(source);
    if (!hasSource) {
      status = '- not in package';
    }
    
    console.log(`  ${component}: ${status}`);
  }
}

function help() {
  console.log(`@vtemian/pi-config - Extended workflow for Pi coding agent

Usage: pi-config <command>

Commands:
  install     Symlink configuration to ~/.pi/agent/
  uninstall   Remove symlinks from ~/.pi/agent/
  status      Show installation status
  help        Show this help message
`);
}

switch (command) {
  case 'install':
    install();
    break;
  case 'uninstall':
    uninstall();
    break;
  case 'status':
    status();
    break;
  case 'help':
  case '--help':
  case '-h':
    help();
    break;
  case undefined:
    help();
    break;
  default:
    console.error(`Unknown command: ${command}`);
    help();
    process.exit(1);
}

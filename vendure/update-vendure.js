#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Read the version from command line arguments
const targetVersion = process.argv[2];

if (!targetVersion) {
  console.error('Error: Please provide a version number.');
  console.log('Usage: node update-vendure.js <version>');
  console.log('Example: node update-vendure.js 3.2.0');
  process.exit(1);
}

console.log(`🔍 Updating all Vendure packages to version ${targetVersion}...`);

// Read package.json
const packageJsonPath = path.join(__dirname, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

// Collect all Vendure dependencies
const vendureDependencies = [];
const vendureDevDependencies = [];

// Check dependencies
if (packageJson.dependencies) {
  Object.keys(packageJson.dependencies).forEach((dep) => {
    if (dep.startsWith('@vendure/')) {
      vendureDependencies.push(dep);
    }
  });
}

// Check devDependencies
if (packageJson.devDependencies) {
  Object.keys(packageJson.devDependencies).forEach((dep) => {
    if (dep.startsWith('@vendure/')) {
      vendureDevDependencies.push(dep);
    }
  });
}

// Create the install command
const allDeps = [...vendureDependencies, ...vendureDevDependencies];
if (allDeps.length === 0) {
  console.log('No Vendure dependencies found in package.json');
  process.exit(0);
}

// Format packages with version
const packagesWithVersion = allDeps.map(pkg => `${pkg}@${targetVersion}`);

// Build the command
const command = `npm install --no-workspaces ${packagesWithVersion.join(' ')}`;

console.log(`📦 Found ${allDeps.length} Vendure packages to update:`);
allDeps.forEach(pkg => console.log(`  - ${pkg} -> ${targetVersion}`));

console.log('\n⚙️  Running update command...');
console.log(`> ${command}`);

try {
  execSync(command, { stdio: 'inherit' });
  console.log('\n✅ Successfully updated all Vendure packages to version', targetVersion);
} catch (error) {
  console.error('\n❌ Error updating Vendure packages:', error.message);
  process.exit(1);
}

// Check for patches that might need updating
const patchesDir = path.join(__dirname, 'patches');
if (fs.existsSync(patchesDir)) {
  const patches = fs.readdirSync(patchesDir)
    .filter(file => file.startsWith('@vendure') && file.endsWith('.patch'));
  
  if (patches.length > 0) {
    console.log('\n⚠️  Warning: The following patches were found and might need to be updated:');
    patches.forEach(patch => console.log(`  - ${patch}`));
    console.log('\nYou may need to recreate these patches for the new version.');
  }
}
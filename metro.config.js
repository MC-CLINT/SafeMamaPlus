// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Tell Expo to bundle .bin files (weights) as assets
config.resolver.assetExts.push('bin');

module.exports = config;
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const defaultBlockList = config.resolver.blockList;
const examplePath = path
  .resolve(__dirname, 'example')
  .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// O template arquivado não participa do app nem da varredura do Metro.
config.resolver.blockList = [
  ...(Array.isArray(defaultBlockList)
    ? defaultBlockList
    : defaultBlockList
      ? [defaultBlockList]
      : []),
  new RegExp(`^${examplePath}(?:[/\\\\]|$)`),
];

module.exports = config;

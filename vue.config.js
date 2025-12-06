const { defineConfig } = require('@vue/cli-service');

module.exports = defineConfig({
  transpileDependencies: true,
  pwa: {
    name: 'Media Player Sync Platform',
    themeColor: '#4a90e2',
    msTileColor: '#1a1a1a',
    workboxOptions: {
      skipWaiting: true,
      clientsClaim: true
    }
  }
});


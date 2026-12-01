import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tutbuddy.app',
  appName: 'TutBuddy',
  webDir: 'dist',
  backgroundColor: '#f8fafc',
  android: {
    backgroundColor: '#f8fafc',
    allowMixedContent: false,
  },
};

export default config;

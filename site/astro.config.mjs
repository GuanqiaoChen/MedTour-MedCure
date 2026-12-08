import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://global.clintraj.icu',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  // Old section URLs, kept working after the navigation restructure
  redirects: {
    '/medical-tourism': '/treatments',
    '/medical-tourism/health-checkup': '/health-checkups',
    '/medical-tourism/concierge': '/patient-guide/concierge',
    '/expert-treatment': '/treatments',
    '/expert-treatment/emergency-care': '/treatments/fast-track',
    '/resources/cost-calculator': '/costs',
    '/resources/patient-guide': '/patient-guide',
    '/medical-tourism/dental': '/treatments/dental',
    '/medical-tourism/eye-care': '/treatments/eye-care',
    '/medical-tourism/aesthetics': '/treatments/aesthetics',
    '/medical-tourism/tcm-wellness': '/treatments/tcm-wellness',
    '/medical-tourism/rehabilitation': '/treatments/rehabilitation',
    '/medical-tourism/recovery-travel': '/treatments/recovery-travel',
    '/expert-treatment/second-opinion': '/treatments/second-opinion',
    '/expert-treatment/cancer-care': '/treatments/cancer-care',
    '/expert-treatment/cardiology': '/treatments/cardiology',
    '/expert-treatment/neuroscience': '/treatments/neuroscience',
    '/expert-treatment/orthopedics': '/treatments/orthopedics',
  },
  build: { format: 'directory' },
  vite: {
    build: { chunkSizeWarningLimit: 1500 },
  },
});

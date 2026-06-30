export const brand = {
  name: 'ItineraryAI',
  tagline: 'Plan your perfect trip with AI',
  description:
    'ItineraryAI builds real, day-by-day travel itineraries using AI — with actual places, live prices, and a shareable PDF. Free to try, no credit card needed.',
  url: 'https://itineraryai.vercel.app', // update after deploy
  twitterHandle: '@itineraryai',
  logo: '/images/logo.png',
  ogImage: '/images/og-default.png',
  themeColor: '#EA580C', // orange-600
  colors: {
    primary: '#EA580C', // orange-600
    primaryLight: '#FFF7ED', // orange-50
    dark: '#C2410C', // orange-700
    success: '#D97706', // amber-600
    successLight: '#FFFBEB', // amber-50
    neutral: '#FAFAF9', // stone-50
    border: '#E7E5E4', // stone-200
    text: '#1C1917', // stone-900
    muted: '#78716C', // stone-500
  },
} as const;

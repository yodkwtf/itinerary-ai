export const PLANS = {
  FREE: {
    id: 'free',
    name: 'Free',
    price: 0,
    label: 'Get started',
    features: {
      tripsPerMonth: 3,
      maxDaysPerTrip: 5,
      pdfExport: false,
      shareableLink: false,
      mapView: false,
      priorityGeneration: false,
      emailSupport: false,
    },
  },
  PRO: {
    id: 'pro',
    name: 'Pro',
    price: 499, // INR per month
    label: 'Upgrade to Pro',
    razorpayPlanId: 'plan_XXXXXXXXXXXXXXXX', // fill after creating in Razorpay dashboard
    features: {
      tripsPerMonth: Infinity,
      maxDaysPerTrip: 30,
      pdfExport: true,
      shareableLink: true,
      mapView: true,
      priorityGeneration: true,
      emailSupport: true,
    },
  },
} as const;

export type PlanId = keyof typeof PLANS;

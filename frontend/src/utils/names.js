const viewerNames = [
  'Aisha Sharma',
  'Rahul Verma',
  'Priya Singh',
  'Amit Patel',
  'Sneha Reddy',
  'Vikram Malhotra',
  'Anjali Gupta',
  'Arjun Iyer',
  'Kavita Rao',
  'Rohan Joshi',
  'Meera Nair',
  'Sanjay Mehra'
];

/**
 * Returns a stable random name based on the seed (e.g., user ID or email)
 * If no seed is provided, returns a truly random name.
 */
export const getViewerName = (seed) => {
  if (!seed) return viewerNames[Math.floor(Math.random() * viewerNames.length)];
  
  // Simple hash for seed
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % viewerNames.length;
  return viewerNames[index];
};

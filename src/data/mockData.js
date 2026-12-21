export const quickPrompts = [
  { id: '1', label: 'Summarize this contract', icon: 'document-text-outline' },
  { id: '2', label: 'Explain Section 14', icon: 'book-outline' },
  { id: '3', label: 'Find legal risks', icon: 'warning-outline' },
];

export const initialMessages = [
  {
    id: 'm1',
    sender: 'bot',
    text: "Hello! I'm your Legal AI Assistant. How can I help you today?",
    time: '09:30 AM',
  },
];

export const searchHistory = [
  { id: 'h1', query: 'What is a legal notice?', date: 'May 25, 2025 • 09:31 AM' },
  { id: 'h2', query: 'Explain Section 14', date: 'May 24, 2025 • 04:15 PM' },
  { id: 'h3', query: 'Risks in rental agreement', date: 'May 24, 2025 • 11:20 AM' },
  { id: 'h4', query: 'Consumer rights in India', date: 'May 23, 2025 • 06:45 PM' },
  { id: 'h5', query: 'Summarize this contract', date: 'May 23, 2025 • 02:30 PM' },
  { id: 'h6', query: 'What is FIR?', date: 'May 22, 2025 • 10:10 AM' },
  { id: 'h7', query: 'Cheque bounce case', date: 'May 21, 2025 • 05:50 PM' },
];

export const documentSummary = {
  fileName: 'Rental_Agreement.pdf',
  meta: 'May 25, 2025 • 2.4 MB',
  keyPoints: [
    'This agreement is between the landlord and tenant for residential use.',
    'Monthly rent is due on the 5th of every month.',
    'Security deposit is refundable with terms and conditions.',
  ],
  risks: [
    'Early termination clause is one-sided.',
    'High penalty for late payment.',
    'Unclear maintenance responsibilities.',
  ],
  clauses: [
    'Clause 4: Rent & Payment',
    'Clause 7: Termination',
    'Clause 9: Dispute Resolution',
  ],
};

export const themeOptions = [
  { id: 'cyber', name: 'Cyber', colors: ['#6366f1', '#a855f7'] },
  { id: 'sunset', name: 'Sunset', colors: ['#f97316', '#ef4444'] },
  { id: 'ocean', name: 'Ocean', colors: ['#06b6d4', '#3b82f6'] },
];

export const accentColors = ['#6366f1', '#a855f7', '#ec4899', '#f97316', '#22c55e', '#06b6d4'];

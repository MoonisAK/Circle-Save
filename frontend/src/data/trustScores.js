export const trustScoreData = {
  overall: 92,
  onTimePayments: 18,
  latePayments: 1,
  missedPayments: 0,
  totalPayments: 19,
  streakDays: 45,
  rank: 'Excellent',
  monthlyHistory: [
    { month: 'Oct', score: 85, payments: 2, onTime: 2 },
    { month: 'Nov', score: 87, payments: 2, onTime: 2 },
    { month: 'Dec', score: 88, payments: 3, onTime: 3 },
    { month: 'Jan', score: 90, payments: 3, onTime: 3 },
    { month: 'Feb', score: 89, payments: 3, onTime: 2 },
    { month: 'Mar', score: 88, payments: 3, onTime: 2 },
    { month: 'Apr', score: 91, payments: 3, onTime: 3 },
    { month: 'May', score: 92, payments: 0, onTime: 0 },
  ],
  breakdown: [
    { label: 'Payment Timeliness', score: 95, weight: 40, description: 'How often you pay on time' },
    { label: 'Consistency', score: 90, weight: 25, description: 'How regularly you make payments' },
    { label: 'Group Participation', score: 88, weight: 20, description: 'Active engagement in your circles' },
    { label: 'Account Age', score: 92, weight: 15, description: 'How long you have been a member' },
  ],
};

export const trustScoreExplanation = [
  {
    title: 'What is a Trust Score?',
    description: 'Your Trust Score reflects how reliable you are as a savings circle member. It ranges from 0 to 100, with higher scores indicating greater trustworthiness.',
  },
  {
    title: 'How is it calculated?',
    description: 'Your score is based on payment timeliness (40%), consistency (25%), group participation (20%), and account age (15%).',
  },
  {
    title: 'Why does it matter?',
    description: 'A high Trust Score helps you join premium groups, get priority payout positions, and builds your financial reputation within the community.',
  },
  {
    title: 'How to improve?',
    description: 'Pay on time, every time. Stay active in your groups, and avoid missing or defaulting on payments.',
  },
];

export const trustScoreData = {
  overall: 0,
  onTimePayments: 0,
  latePayments: 0,
  missedPayments: 0,
  totalPayments: 0,
  streakDays: 0,
  rank: 'New Member',
  monthlyHistory: [
    { month: 'Jan', score: 0, payments: 0, onTime: 0 },
    { month: 'Feb', score: 0, payments: 0, onTime: 0 },
    { month: 'Mar', score: 0, payments: 0, onTime: 0 },
    { month: 'Apr', score: 0, payments: 0, onTime: 0 },
    { month: 'May', score: 0, payments: 0, onTime: 0 },
  ],
  breakdown: [
    { label: 'Payment Timeliness', score: 0, weight: 40, description: 'How often you pay on time' },
    { label: 'Consistency', score: 0, weight: 25, description: 'How regularly you make payments' },
    { label: 'Group Participation', score: 0, weight: 20, description: 'Active engagement in your circles' },
    { label: 'Account Age', score: 0, weight: 15, description: 'How long you have been a member' },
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

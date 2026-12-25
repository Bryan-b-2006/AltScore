/**
 * 10 Updated Demo Profiles for V2 Scoring System
 * Aligned with Manual Mode V2 ML pipeline and new 6-section form structure
 */

export interface DemoProfileV2 {
  id: number;
  name: string;
  age: number;
  city: string;
  state: string;
  // Form data matching essential-info-form structure
  fullName: string;
  gender: string;
  monthlyIncome: number;
  aadhaarNumber: string;
  panNumber: string;
  monthlyExpenses: number;
  hasEmi: string;
  emiAmount: number;
  upiTransactionsPerMonth: number;
  billPaymentHistory: string;
  employmentType: string;
  yearsExperience: number;
  officeAttendance: number;
  employmentStability: string;
  ownsHouse: string;
  ownsCar: string;
  paidSubscriptions: number;
  entertainmentSpend: number;
  gamblingHistory: string;
  highRiskLoans: string;
  psychometricScore: number;
  aadhaarValid: boolean;
  panValid: boolean;
  expectedCategory: 'Excellent' | 'Safe' | 'Monitor' | 'High Risk';
  description: string;
  keyHighlights: string[];
}

export const demoProfilesV2: DemoProfileV2[] = [
  {
    id: 1,
    name: "Arjun Mehta",
    fullName: "Arjun Mehta",
    age: 32,
    gender: "Male",
    city: "Mumbai",
    state: "Maharashtra",
    monthlyIncome: 120000,
    aadhaarNumber: "234567890123",
    panNumber: "ABCDE1234F",
    monthlyExpenses: 40000,
    hasEmi: "No",
    emiAmount: 0,
    upiTransactionsPerMonth: 150,
    billPaymentHistory: "On-time",
    employmentType: "Salaried",
    yearsExperience: 10,
    officeAttendance: 95,
    employmentStability: "Stable",
    ownsHouse: "Yes",
    ownsCar: "Yes",
    paidSubscriptions: 3,
    entertainmentSpend: 3000,
    gamblingHistory: "No",
    highRiskLoans: "No",
    psychometricScore: 9.0,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Excellent",
    description: "High-earning tech professional with excellent financial discipline and strong psychometric profile",
    keyHighlights: [
      "₹1.2L monthly income with 33% expense ratio",
      "No EMIs, excellent payment history",
      "10 years experience, 95% attendance",
      "Owns house and car - strong asset base",
      "Outstanding psychometric score (9.0/10)"
    ]
  },
  {
    id: 2,
    name: "Neha Sharma",
    fullName: "Neha Sharma",
    age: 29,
    gender: "Female",
    city: "Pune",
    state: "Maharashtra",
    monthlyIncome: 100000,
    aadhaarNumber: "345678901234",
    panNumber: "BCDEF2345G",
    monthlyExpenses: 30000,
    hasEmi: "No",
    emiAmount: 0,
    upiTransactionsPerMonth: 100,
    billPaymentHistory: "On-time",
    employmentType: "Salaried",
    yearsExperience: 8,
    officeAttendance: 90,
    employmentStability: "Stable",
    ownsHouse: "Yes",
    ownsCar: "No",
    paidSubscriptions: 2,
    entertainmentSpend: 2500,
    gamblingHistory: "No",
    highRiskLoans: "No",
    psychometricScore: 8.5,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Excellent",
    description: "Marketing manager with strong financial management and homeowner stability",
    keyHighlights: [
      "₹1L income with excellent 30% expense ratio",
      "Homeowner with 8 years stable employment",
      "Consistent payment history, no risky behavior",
      "Strong psychometric assessment (8.5/10)",
      "Conservative spending patterns"
    ]
  },
  {
    id: 3,
    name: "Karan Malhotra",
    fullName: "Karan Malhotra",
    age: 35,
    gender: "Male",
    city: "Bengaluru",
    state: "Karnataka",
    monthlyIncome: 150000,
    aadhaarNumber: "456789012345",
    panNumber: "CDEFG3456H",
    monthlyExpenses: 50000,
    hasEmi: "Yes",
    emiAmount: 25000,
    upiTransactionsPerMonth: 120,
    billPaymentHistory: "On-time",
    employmentType: "Self-Employed",
    yearsExperience: 12,
    officeAttendance: 92,
    employmentStability: "Stable",
    ownsHouse: "Yes",
    ownsCar: "Yes",
    paidSubscriptions: 4,
    entertainmentSpend: 4000,
    gamblingHistory: "No",
    highRiskLoans: "No",
    psychometricScore: 8.0,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Safe",
    description: "Successful entrepreneur with manageable EMI burden and strong asset portfolio",
    keyHighlights: [
      "₹1.5L income, self-employed business owner",
      "EMI of ₹25K (17% of income - manageable)",
      "Owns both house and car",
      "12 years business experience",
      "Good psychometric stability (8.0/10)"
    ]
  },
  {
    id: 4,
    name: "Priya Nair",
    fullName: "Priya Nair",
    age: 27,
    gender: "Female",
    city: "Kochi",
    state: "Kerala",
    monthlyIncome: 80000,
    aadhaarNumber: "567890123456",
    panNumber: "DEFGH4567I",
    monthlyExpenses: 35000,
    hasEmi: "No",
    emiAmount: 0,
    upiTransactionsPerMonth: 80,
    billPaymentHistory: "On-time",
    employmentType: "Salaried",
    yearsExperience: 5,
    officeAttendance: 85,
    employmentStability: "Stable",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 2,
    entertainmentSpend: 2000,
    gamblingHistory: "No",
    highRiskLoans: "No",
    psychometricScore: 7.0,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Safe",
    description: "Young professional with good income growth potential and responsible spending",
    keyHighlights: [
      "₹80K income, 44% expense ratio",
      "No EMIs, building savings phase",
      "5 years experience, stable employment",
      "Conservative lifestyle, no risky behaviors",
      "Solid psychometric foundation (7.0/10)"
    ]
  },
  {
    id: 5,
    name: "Rohan Gupta",
    fullName: "Rohan Gupta",
    age: 30,
    gender: "Male",
    city: "Delhi",
    state: "Delhi NCR",
    monthlyIncome: 90000,
    aadhaarNumber: "678901234567",
    panNumber: "EFGHI5678J",
    monthlyExpenses: 40000,
    hasEmi: "Yes",
    emiAmount: 18000,
    upiTransactionsPerMonth: 90,
    billPaymentHistory: "On-time",
    employmentType: "Salaried",
    yearsExperience: 7,
    officeAttendance: 88,
    employmentStability: "Stable",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 3,
    entertainmentSpend: 2200,
    gamblingHistory: "No",
    highRiskLoans: "No",
    psychometricScore: 6.5,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Safe",
    description: "Mid-career professional with reasonable EMI load and consistent payment behavior",
    keyHighlights: [
      "₹90K income with ₹18K EMI (20% ratio)",
      "Consistent payment history, stable job",
      "7 years experience in NCR market",
      "Moderate spending, building assets",
      "Decent psychometric profile (6.5/10)"
    ]
  },
  {
    id: 6,
    name: "Sneha Iyer",
    fullName: "Sneha Iyer",
    age: 40,
    gender: "Female",
    city: "Chennai",
    state: "Tamil Nadu",
    monthlyIncome: 60000,
    aadhaarNumber: "789012345678",
    panNumber: "FGHIJ6789K",
    monthlyExpenses: 35000,
    hasEmi: "Yes",
    emiAmount: 15000,
    upiTransactionsPerMonth: 70,
    billPaymentHistory: "Delayed",
    employmentType: "Self-Employed",
    yearsExperience: 10,
    officeAttendance: 80,
    employmentStability: "Job Changes",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 4,
    entertainmentSpend: 5000,
    gamblingHistory: "No",
    highRiskLoans: "Yes",
    psychometricScore: 6.0,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Monitor",
    description: "Self-employed with payment delays and job instability requiring monitoring",
    keyHighlights: [
      "₹60K income, 58% expense ratio",
      "Payment delays and job instability",
      "High-risk loan history present",
      "Self-employed with variable income",
      "Moderate psychometric score (6.0/10)"
    ]
  },
  {
    id: 7,
    name: "Dev Verma",
    fullName: "Dev Verma",
    age: 33,
    gender: "Male",
    city: "Hyderabad",
    state: "Telangana",
    monthlyIncome: 55000,
    aadhaarNumber: "890123456789",
    panNumber: "GHIJK7890L",
    monthlyExpenses: 32000,
    hasEmi: "No",
    emiAmount: 0,
    upiTransactionsPerMonth: 60,
    billPaymentHistory: "On-time",
    employmentType: "Salaried",
    yearsExperience: 6,
    officeAttendance: 75,
    employmentStability: "Job Changes",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 2,
    entertainmentSpend: 3000,
    gamblingHistory: "No",
    highRiskLoans: "Yes",
    psychometricScore: 5.5,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "Monitor",
    description: "Salaried employee with job instability and some high-risk financial history",
    keyHighlights: [
      "₹55K income, 58% expense ratio",
      "Job changes affecting stability",
      "Low attendance (75%) and high-risk loans",
      "Limited financial cushion",
      "Below-average psychometric score (5.5/10)"
    ]
  },
  {
    id: 8,
    name: "Ananya Das",
    fullName: "Ananya Das",
    age: 28,
    gender: "Female",
    city: "Kolkata",
    state: "West Bengal",
    monthlyIncome: 40000,
    aadhaarNumber: "901234567890",
    panNumber: "HIJKL8901M",
    monthlyExpenses: 30000,
    hasEmi: "Yes",
    emiAmount: 12000,
    upiTransactionsPerMonth: 40,
    billPaymentHistory: "Delayed",
    employmentType: "Self-Employed",
    yearsExperience: 3,
    officeAttendance: 60,
    employmentStability: "Job Changes",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 1,
    entertainmentSpend: 7000,
    gamblingHistory: "Yes",
    highRiskLoans: "Yes",
    psychometricScore: 5.0,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "High Risk",
    description: "Freelancer with multiple risk factors including gambling and payment delays",
    keyHighlights: [
      "₹40K income with 75% expense ratio",
      "High EMI burden (30% of income)",
      "Gambling history and payment delays",
      "Very low work attendance (60%)",
      "Poor psychometric assessment (5.0/10)"
    ]
  },
  {
    id: 9,
    name: "Vikram Singh",
    fullName: "Vikram Singh",
    age: 36,
    gender: "Male",
    city: "Jaipur",
    state: "Rajasthan",
    monthlyIncome: 35000,
    aadhaarNumber: "012345678901",
    panNumber: "IJKLM9012N",
    monthlyExpenses: 25000,
    hasEmi: "Yes",
    emiAmount: 10000,
    upiTransactionsPerMonth: 30,
    billPaymentHistory: "Delayed",
    employmentType: "Student",
    yearsExperience: 0,
    officeAttendance: 50,
    employmentStability: "Job Changes",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 0,
    entertainmentSpend: 9000,
    gamblingHistory: "Yes",
    highRiskLoans: "Yes",
    psychometricScore: 4.5,
    aadhaarValid: true,
    panValid: true,
    expectedCategory: "High Risk",
    description: "Student status with multiple financial stress indicators and risky behaviors",
    keyHighlights: [
      "₹35K income, 71% expense ratio",
      "Student status with high EMI (29%)",
      "Gambling and high entertainment spend",
      "Multiple payment delays and instability",
      "Low psychometric score (4.5/10)"
    ]
  },
  {
    id: 10,
    name: "Meena Khanna",
    fullName: "Meena Khanna",
    age: 25,
    gender: "Female",
    city: "Lucknow",
    state: "Uttar Pradesh",
    monthlyIncome: 25000,
    aadhaarNumber: "123456789012",
    panNumber: "JKLMN0123O",
    monthlyExpenses: 20000,
    hasEmi: "Yes",
    emiAmount: 8000,
    upiTransactionsPerMonth: 20,
    billPaymentHistory: "Delayed",
    employmentType: "Unemployed",
    yearsExperience: 0,
    officeAttendance: 30,
    employmentStability: "Job Changes",
    ownsHouse: "No",
    ownsCar: "No",
    paidSubscriptions: 0,
    entertainmentSpend: 12000,
    gamblingHistory: "Yes",
    highRiskLoans: "Yes",
    psychometricScore: 3.5,
    aadhaarValid: false,
    panValid: false,
    expectedCategory: "High Risk",
    description: "Unemployed with incomplete documentation and severe financial stress indicators",
    keyHighlights: [
      "₹25K income, 80% expense ratio",
      "Unemployed status with EMI burden",
      "Invalid Aadhaar and PAN documents",
      "Excessive entertainment spend (48%)",
      "Critical psychometric profile (3.5/10)"
    ]
  }
];

/**
 * Calculate V2 Demo Scoring - matches Manual Mode V2 logic
 */
export interface DemoScoringV2 {
  basicKyc: number;
  financialBehaviour: number;
  employmentAttendance: number;
  assetsLifestyle: number;
  riskFactors: number;
  psychometric: number;
  finalScore: number;
  weightedBreakdown: {
    basicKyc: number;
    financialBehaviour: number;
    employmentAttendance: number;
    assetsLifestyle: number;
    riskFactors: number;
    psychometric: number;
  };
}

export function calculateDemoScoringV2(profile: DemoProfileV2): DemoScoringV2 {
  // 1. Basic KYC (Weight: 0.1)
  let basicKyc = 0;
  if (profile.aadhaarValid) basicKyc += 40;
  if (profile.panValid) basicKyc += 40;
  if (profile.aadhaarValid && profile.panValid) basicKyc += 20; // Bonus
  basicKyc = Math.min(basicKyc, 100);
  
  // 2. Financial Behaviour (Weight: 0.3)
  let financialBehaviour = 50; // Base score
  
  // Income level adjustments
  if (profile.monthlyIncome >= 100000) financialBehaviour += 20;
  else if (profile.monthlyIncome >= 75000) financialBehaviour += 15;
  else if (profile.monthlyIncome >= 50000) financialBehaviour += 10;
  else if (profile.monthlyIncome < 30000) financialBehaviour -= 15;
  
  // Expense ratio
  const expenseRatio = profile.monthlyExpenses / profile.monthlyIncome;
  if (expenseRatio < 0.4) financialBehaviour += 20;
  else if (expenseRatio < 0.6) financialBehaviour += 10;
  else if (expenseRatio > 0.8) financialBehaviour -= 20;
  
  // EMI burden
  if (profile.emiAmount > 0) {
    const emiRatio = profile.emiAmount / profile.monthlyIncome;
    if (emiRatio > 0.4) financialBehaviour -= 25;
    else if (emiRatio > 0.25) financialBehaviour -= 10;
  }
  
  // UPI transactions
  if (profile.upiTransactionsPerMonth >= 100) financialBehaviour += 10;
  else if (profile.upiTransactionsPerMonth < 30) financialBehaviour -= 10;
  
  // Bill payment history
  if (profile.billPaymentHistory === 'On-time') financialBehaviour += 15;
  else financialBehaviour -= 20;
  
  financialBehaviour = Math.max(0, Math.min(financialBehaviour, 100));
  
  // 3. Employment & Attendance (Weight: 0.2)
  let employmentAttendance = 50; // Base score
  
  if (profile.employmentType === 'Salaried') employmentAttendance += 20;
  else if (profile.employmentType === 'Self-Employed') employmentAttendance += 10;
  else if (profile.employmentType === 'Student') employmentAttendance -= 10;
  else if (profile.employmentType === 'Unemployed') employmentAttendance -= 30;
  
  if (profile.yearsExperience >= 10) employmentAttendance += 15;
  else if (profile.yearsExperience >= 5) employmentAttendance += 10;
  else if (profile.yearsExperience >= 2) employmentAttendance += 5;
  
  if (profile.officeAttendance >= 90) employmentAttendance += 15;
  else if (profile.officeAttendance >= 80) employmentAttendance += 10;
  else if (profile.officeAttendance < 60) employmentAttendance -= 20;
  
  if (profile.employmentStability === 'Stable') employmentAttendance += 10;
  else employmentAttendance -= 15;
  
  employmentAttendance = Math.max(0, Math.min(employmentAttendance, 100));
  
  // 4. Assets & Lifestyle (Weight: 0.1)
  let assetsLifestyle = 30; // Base score
  
  if (profile.ownsHouse === 'Yes') assetsLifestyle += 40;
  if (profile.ownsCar === 'Yes') assetsLifestyle += 30;
  
  if (profile.paidSubscriptions >= 2 && profile.paidSubscriptions <= 5) assetsLifestyle += 15;
  else if (profile.paidSubscriptions > 8) assetsLifestyle -= 10;
  
  const entertainmentRatio = profile.entertainmentSpend / profile.monthlyIncome;
  if (entertainmentRatio > 0.3) assetsLifestyle -= 25;
  else if (entertainmentRatio > 0.2) assetsLifestyle -= 10;
  else if (entertainmentRatio < 0.05) assetsLifestyle += 5;
  
  assetsLifestyle = Math.max(0, Math.min(assetsLifestyle, 100));
  
  // 5. Risk Factors (Weight: 0.1) - Inverse scoring
  let riskFactors = 100; // Start high, deduct for risks
  
  if (profile.gamblingHistory === 'Yes') riskFactors -= 40;
  if (profile.highRiskLoans === 'Yes') riskFactors -= 30;
  if (profile.billPaymentHistory === 'Delayed') riskFactors -= 20;
  if (profile.employmentStability === 'Job Changes') riskFactors -= 15;
  
  riskFactors = Math.max(0, Math.min(riskFactors, 100));
  
  // 6. Psychometric (Weight: 0.3) - Convert to 0-100 scale
  const psychometric = profile.psychometricScore * 10;
  
  // Calculate weighted contributions
  const weightedBreakdown = {
    basicKyc: (basicKyc * 0.1) / 10,
    financialBehaviour: (financialBehaviour * 0.3) / 10,
    employmentAttendance: (employmentAttendance * 0.2) / 10,
    assetsLifestyle: (assetsLifestyle * 0.1) / 10,
    riskFactors: (riskFactors * 0.1) / 10,
    psychometric: (psychometric * 0.3) / 10
  };
  
  // Final score (0.5 to 9.8 range)
  const rawFinalScore = Object.values(weightedBreakdown).reduce((sum, score) => sum + score, 0);
  const finalScore = Math.max(0.5, Math.min(9.8, rawFinalScore));
  
  return {
    basicKyc,
    financialBehaviour,
    employmentAttendance,
    assetsLifestyle,
    riskFactors,
    psychometric,
    finalScore,
    weightedBreakdown
  };
}

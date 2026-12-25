import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  User, 
  DollarSign, 
  Briefcase, 
  Home, 
  Brain, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Shield,
  Target,
  Timer,
  IdCard,
  CreditCard
} from "lucide-react";

interface ScoreBreakdownV2Props {
  data: {
    fullName: string;
    age: number;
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
    mlPrediction?: any;
  };
  psychometricScore?: number;
  psychometricTimePenalty?: boolean;
  finalScore?: number;
}

export function ScoreBreakdownV2({ 
  data, 
  psychometricScore = 0, 
  psychometricTimePenalty = false,
  finalScore = 0 
}: ScoreBreakdownV2Props) {
  
  // Document validation
  const aadhaarValid = /^[2-9][0-9]{11}$/.test(data.aadhaarNumber);
  const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(data.panNumber);

  // Calculate component scores based on V2 weights
  const calculateComponentScores = () => {
    const scores: any = {};
    
    // 1. Basic KYC (10% weight)
    let kycScore = 0;
    if (aadhaarValid) kycScore += 40;
    if (panValid) kycScore += 40;
    if (aadhaarValid && panValid) kycScore += 20; // Trust bonus
    scores.basicKyc = Math.min(kycScore, 100);
    
    // 2. Financial Behaviour (25% weight)
    let financialScore = 50;
    
    // Income level
    if (data.monthlyIncome >= 100000) financialScore += 20;
    else if (data.monthlyIncome >= 75000) financialScore += 15;
    else if (data.monthlyIncome >= 50000) financialScore += 10;
    else if (data.monthlyIncome < 30000) financialScore -= 10;
    
    // Expense ratio
    const expenseRatio = data.monthlyExpenses / Math.max(data.monthlyIncome, 1);
    if (expenseRatio < 0.6) financialScore += 15;
    else if (expenseRatio > 0.9) financialScore -= 15;
    
    // EMI burden
    if (data.emiAmount > 0) {
      const emiRatio = data.emiAmount / Math.max(data.monthlyIncome, 1);
      if (emiRatio > 0.5) financialScore -= 20;
      else if (emiRatio > 0.3) financialScore -= 10;
    }
    
    // UPI and payment history
    if (data.upiTransactionsPerMonth >= 50) financialScore += 10;
    else if (data.upiTransactionsPerMonth < 10) financialScore -= 5;
    
    if (data.billPaymentHistory === 'On-time') financialScore += 15;
    else financialScore -= 15;
    
    scores.financialBehaviour = Math.max(0, Math.min(financialScore, 100));
    
    // 3. Employment & Attendance (15% weight)
    let employmentScore = 50;
    
    if (data.employmentType === 'Salaried') employmentScore += 20;
    else if (data.employmentType === 'Student') employmentScore -= 10;
    
    if (data.yearsExperience >= 5) employmentScore += 15;
    else if (data.yearsExperience >= 2) employmentScore += 10;
    
    if (data.officeAttendance >= 90) employmentScore += 10;
    else if (data.officeAttendance < 60) employmentScore -= 15;
    
    if (data.employmentStability === 'Stable') employmentScore += 10;
    else employmentScore -= 15;
    
    scores.employmentAttendance = Math.max(0, Math.min(employmentScore, 100));
    
    // 4. Lifestyle & Subscriptions (10% weight)
    let lifestyleScore = 60;
    
    if (2 <= data.paidSubscriptions && data.paidSubscriptions <= 5) lifestyleScore += 20;
    else if (data.paidSubscriptions > 8) lifestyleScore -= 10;
    
    const entertainmentRatio = data.entertainmentSpend / Math.max(data.monthlyIncome, 1);
    if (entertainmentRatio > 0.2) lifestyleScore -= 20;
    else if (entertainmentRatio < 0.05) lifestyleScore += 10;
    
    scores.lifestyleSubscriptions = Math.max(0, Math.min(lifestyleScore, 100));
    
    // 5. Risk Factors (15% weight)
    let riskScore = 80;
    
    if (data.gamblingHistory === 'Yes') riskScore -= 30;
    if (data.highRiskLoans === 'Yes') riskScore -= 25;
    
    scores.riskFactors = Math.max(0, Math.min(riskScore, 100));
    
    // 6. Assets (5% weight)
    let assetScore = 30;
    
    if (data.ownsHouse === 'Yes') assetScore += 40;
    if (data.ownsCar === 'Yes') assetScore += 30;
    
    scores.assets = Math.max(0, Math.min(assetScore, 100));
    
    // 7. Psychometric (20% weight)
    let finalPsychScore = psychometricScore;
    if (psychometricTimePenalty) {
      finalPsychScore = Math.max(finalPsychScore * 0.8, 0); // 20% penalty
    }
    scores.psychometric = finalPsychScore;
    
    return scores;
  };

  const componentScores = calculateComponentScores();
  
  // Use ML prediction component scores if available, otherwise use calculated scores
  const mlScores = data.mlPrediction?.component_scores || {};
  const displayScores = {
    basicKyc: mlScores.basic_kyc || componentScores.basicKyc,
    financialBehaviour: mlScores.financial_behaviour || componentScores.financialBehaviour,
    employmentAttendance: mlScores.employment_attendance || componentScores.employmentAttendance,
    lifestyleSubscriptions: mlScores.lifestyle_subscriptions || componentScores.lifestyleSubscriptions,
    riskFactors: mlScores.risk_factors || componentScores.riskFactors,
    assets: mlScores.assets || componentScores.assets,
    psychometric: mlScores.psychometric || componentScores.psychometric
  };

  // Calculate weighted final score
  const calculatedFinalScore = (
    (displayScores.basicKyc * 0.10) +
    (displayScores.financialBehaviour * 0.25) +
    (displayScores.employmentAttendance * 0.15) +
    (displayScores.lifestyleSubscriptions * 0.10) +
    (displayScores.riskFactors * 0.15) +
    (displayScores.assets * 0.05) +
    (displayScores.psychometric * 0.20)
  ) / 10; // Convert to 0-10 scale

  const overallScore = data.mlPrediction?.credit_score || calculatedFinalScore || finalScore;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  const getRiskCategory = (score: number) => {
    if (score >= 8.5) return { label: "Excellent", color: "text-green-600" };
    if (score >= 6.5) return { label: "Safe", color: "text-blue-600" };
    if (score >= 4.5) return { label: "Monitor", color: "text-yellow-600" };
    return { label: "High Risk", color: "text-red-600" };
  };

  const riskCategory = getRiskCategory(overallScore);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Overall Score Summary */}
      <Card className="border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Target className="h-6 w-6" />
              AltScore V2 Credit Assessment Results
            </span>
            <div className="flex items-center gap-3">
              <Badge 
                variant={getScoreBadgeVariant(overallScore * 10)} 
                className="text-lg px-3 py-1"
              >
                {overallScore.toFixed(1)}/10
              </Badge>
              <Badge 
                variant="outline" 
                className={`${riskCategory.color} border-current`}
              >
                {riskCategory.label}
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p><strong>Applicant:</strong> {data.fullName}</p>
              <p><strong>Age:</strong> {data.age} years</p>
              <p><strong>Monthly Income:</strong> ₹{data.monthlyIncome.toLocaleString()}</p>
            </div>
            <div>
              <p><strong>Employment:</strong> {data.employmentType}</p>
              <p><strong>Experience:</strong> {data.yearsExperience} years</p>
              <p><strong>ML Confidence:</strong> {data.mlPrediction?.confidence ? (data.mlPrediction.confidence * 100).toFixed(0) + "%" : "N/A"}</p>
            </div>
          </div>
          <Progress value={overallScore * 10} className="h-3" />
        </CardContent>
      </Card>

      {/* Component Score Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Detailed Scoring Breakdown
          </CardTitle>
          <p className="text-sm text-gray-600">AltScore V2 weighted component analysis</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-semibold">Component</th>
                  <th className="text-center p-3 font-semibold">Weight</th>
                  <th className="text-center p-3 font-semibold">Weighted Points</th>
                  <th className="text-left p-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <IdCard className="h-4 w-4 text-blue-600" />
                      Basic KYC
                    </div>
                  </td>
                  <td className="text-center p-3">10%</td>
                  <td className="text-center p-3">{((displayScores.basicKyc || 0) * 0.10 / 10).toFixed(2)}</td>
                  <td className="p-3">
                    {aadhaarValid && panValid ? (
                      <span className="text-green-600">✓ Documents Verified</span>
                    ) : (
                      <span className="text-yellow-600">⚠ Check Documents</span>
                    )}
                  </td>
                </tr>
                
                <tr className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      Financial Behaviour
                    </div>
                  </td>
                  <td className="text-center p-3">25%</td>
                  <td className="text-center p-3">{((displayScores.financialBehaviour || 0) * 0.25 / 10).toFixed(2)}</td>
                  <td className="p-3">
                    {data.billPaymentHistory === 'On-time' ? (
                      <span className="text-green-600">✓ Good Payment History</span>
                    ) : (
                      <span className="text-red-600">⚠ Payment Delays</span>
                    )}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-purple-600" />
                      Employment & Attendance
                    </div>
                  </td>
                  <td className="text-center p-3">15%</td>
                  <td className="text-center p-3">{((displayScores.employmentAttendance || 0) * 0.15 / 10).toFixed(2)}</td>
                  <td className="p-3">
                    {data.employmentStability === 'Stable' ? (
                      <span className="text-green-600">✓ Stable Employment</span>
                    ) : (
                      <span className="text-yellow-600">⚠ Job Changes</span>
                    )}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-orange-600" />
                      Lifestyle & Subscriptions
                    </div>
                  </td>
                  <td className="text-center p-3">10%</td>
                  <td className="text-center p-3">{((displayScores.lifestyleSubscriptions || 0) * 0.10 / 10).toFixed(2)}</td>
                  <td className="p-3">
                    {data.paidSubscriptions >= 2 && data.paidSubscriptions <= 5 ? (
                      <span className="text-green-600">✓ Balanced Spending</span>
                    ) : (
                      <span className="text-yellow-600">⚠ Review Spending</span>
                    )}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      Risk Factors
                    </div>
                  </td>
                  <td className="text-center p-3">15%</td>
                  <td className="text-center p-3">{((displayScores.riskFactors || 0) * 0.15 / 10).toFixed(2)}</td>
                  <td className="p-3">
                    {data.gamblingHistory === 'No' && data.highRiskLoans === 'No' ? (
                      <span className="text-green-600">✓ Low Risk Profile</span>
                    ) : (
                      <span className="text-red-600">⚠ Risk Factors Present</span>
                    )}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Home className="h-4 w-4 text-indigo-600" />
                      Assets
                    </div>
                  </td>
                  <td className="text-center p-3">5%</td>
                  <td className="text-center p-3">{((displayScores.assets || 0) * 0.05 / 10).toFixed(2)}</td>
                  <td className="p-3">
                    {data.ownsHouse === 'Yes' || data.ownsCar === 'Yes' ? (
                      <span className="text-green-600">✓ Asset Ownership</span>
                    ) : (
                      <span className="text-gray-600">○ No Major Assets</span>
                    )}
                  </td>
                </tr>

                <tr className="border-b font-semibold">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-pink-600" />
                      Psychometric Score
                      {psychometricTimePenalty && (
                        <span title="Time penalty applied">
                          <Timer className="h-3 w-3 text-red-500" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="text-center p-3">20%</td>
                  <td className="text-center p-3">{(displayScores.psychometric * 0.20).toFixed(2)}</td>
                  <td className="p-3">
                    {psychometricTimePenalty ? (
                      <span className="text-red-600">⚠ Time Penalty Applied (-20%)</span>
                    ) : displayScores.psychometric >= 7 ? (
                      <span className="text-green-600">✓ Strong Mindset</span>
                    ) : (
                      <span className="text-yellow-600">○ Average Profile</span>
                    )}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-bold">
                  <td className="p-3">FINAL SCORE</td>
                  <td className="text-center p-3">100%</td>
                  <td className="text-center p-3">{overallScore.toFixed(2)}</td>
                  <td className="p-3">
                    <span className={riskCategory.color + " font-semibold"}>
                      {riskCategory.label}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Shield className="h-5 w-5" />
            Key Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3 text-green-700">Strengths:</h4>
              <ul className="space-y-2 text-sm">
                {aadhaarValid && panValid && (
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Complete document verification
                  </li>
                )}
                {data.billPaymentHistory === 'On-time' && (
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Excellent payment history
                  </li>
                )}
                {data.employmentStability === 'Stable' && (
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Stable employment record
                  </li>
                )}
                {data.gamblingHistory === 'No' && data.highRiskLoans === 'No' && (
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Low risk behavior profile
                  </li>
                )}
                {(data.ownsHouse === 'Yes' || data.ownsCar === 'Yes') && (
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Asset ownership demonstrates stability
                  </li>
                )}
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3 text-red-700">Areas for Improvement:</h4>
              <ul className="space-y-2 text-sm">
                {(!aadhaarValid || !panValid) && (
                  <li className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    Complete document verification required
                  </li>
                )}
                {data.billPaymentHistory === 'Delayed' && (
                  <li className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    Improve bill payment consistency
                  </li>
                )}
                {psychometricTimePenalty && (
                  <li className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    Rushed psychometric assessment detected
                  </li>
                )}
                {(data.emiAmount / data.monthlyIncome) > 0.5 && (
                  <li className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    High EMI burden relative to income
                  </li>
                )}
                {data.gamblingHistory === 'Yes' && (
                  <li className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    Gambling activity increases risk profile
                  </li>
                )}
              </ul>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">Credit Recommendation:</h4>
            <p className="text-sm text-blue-700">
              {overallScore >= 8.5 ? "✅ Excellent profile - Approve with premium rates" :
               overallScore >= 6.5 ? "✅ Good profile - Approve with standard terms" :
               overallScore >= 4.5 ? "⚠️ Average profile - Approve with conditions" :
               "❌ High-risk profile - Recommend decline or alternative products"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

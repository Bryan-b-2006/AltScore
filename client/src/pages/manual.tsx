import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EssentialInfoForm } from "@/components/essential-info-form";
import PsychometricAssessment from "@/components/psychometric-assessment";
import { ScoreBreakdownV2 } from "@/components/score-breakdown-v2";
import { ArrowLeft, CheckCircle, User, Brain, BarChart3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { calculateScores } from "@/lib/scoring-engine";
import { psychometric30Questions } from "@/lib/psychometric-30-questions";
import { PsychometricAnswer } from "@/lib/altscore-engine";

type AssessmentStep = "essential" | "psychometric" | "results";

interface EssentialInfoData {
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
}

export default function Manual() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<AssessmentStep>("essential");
  const [essentialData, setEssentialData] = useState<EssentialInfoData | null>(null);
  const [psychometricAnswers, setPsychometricAnswers] = useState<PsychometricAnswer[]>([]);
  const [psychometricTimePenalty, setPsychometricTimePenalty] = useState(false);
  const [finalResults, setFinalResults] = useState<any>(null);
  const { toast } = useToast();

  const createUserMutation = useMutation({
    mutationFn: async (data: EssentialInfoData) => {
      // Create user with enhanced data structure
      const userData = {
        fullName: data.fullName,
        age: data.age,
        phone: "+91 9999999999", // Default for manual mode
        email: `${data.fullName.toLowerCase().replace(/\s+/g, '')}@manual.assessment`,
        city: "Manual Entry",
        occupation: data.employmentType,
        income: data.monthlyIncome.toString(),
        residential: data.ownsHouse === "Yes" ? "owned" : "rented",
        education: "degree" // Default education level for V2
      };

      const response = await apiRequest("POST", "/api/users", userData);
      return response.json();
    },
    onError: (error) => {
      toast({
        title: "User Creation Failed",
        description: "There was an error creating your profile.",
        variant: "destructive",
      });
      console.error("User creation error:", error);
    },
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async ({ userId, essentialData, psychometricAnswers }: {
      userId: string;
      essentialData: EssentialInfoData;
      psychometricAnswers: PsychometricAnswer[];
    }) => {
      const assessmentData = {
        userId,
        assessmentType: "enhanced_manual",
        psychometricAnswers: psychometricAnswers.reduce((acc, answer) => {
          acc[answer.questionId] = {
            answer: answer.answerOption,
            timeSpent: answer.timeSpent
          };
          return acc;
        }, {} as Record<string, any>),
        documentUploads: {},
        essentialInfo: essentialData,
        mlPrediction: essentialData.mlPrediction
      };

      const response = await apiRequest("POST", "/api/assessments", assessmentData);
      return response.json();
    },
    onError: (error) => {
      toast({
        title: "Assessment Creation Failed",
        description: "There was an error saving your assessment.",
        variant: "destructive",
      });
      console.error("Assessment creation error:", error);
    },
  });

  const handleEssentialInfoComplete = (data: EssentialInfoData & { mlPrediction: any }) => {
    setEssentialData(data);
    setCurrentStep("psychometric");
    
    toast({
      title: "Essential Information Saved",
      description: "Now let's proceed to the psychometric assessment.",
    });
  };

  const handlePsychometricComplete = async (answers: PsychometricAnswer[], timePenalty?: boolean) => {
    setPsychometricAnswers(answers);
    setPsychometricTimePenalty(timePenalty || false);
    
    if (!essentialData) {
      toast({
        title: "Error",
        description: "Essential data is missing. Please restart the assessment.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Create user first
      const user = await createUserMutation.mutateAsync(essentialData);
      
      // Create assessment
      const assessment = await createAssessmentMutation.mutateAsync({
        userId: user.id,
        essentialData,
        psychometricAnswers: answers
      });

      // Calculate comprehensive scores using the scoring engine
      const scoringInput = {
        user,
        assessment,
        psychometricAnswers: answers.reduce((acc, answer) => {
          acc[answer.questionId] = answer.answerOption === 'A' ? 1 : 
                                   answer.answerOption === 'B' ? 2 : 
                                   answer.answerOption === 'C' ? 3 : 4;
          return acc;
        }, {} as Record<string, number>)
      };

      const scores = calculateScores(scoringInput);
      
      // Apply CORRECTED 20% time penalty to psychometric score if applicable
      let finalPsychometricScore = scores.psychometric;
      if (timePenalty) {
        finalPsychometricScore = Math.max(finalPsychometricScore * 0.8, 0); // 20% penalty
      }

      const finalResults = {
        user,
        assessment,
        scores: {
          ...scores,
          psychometric: finalPsychometricScore
        },
        essentialData,
        psychometricAnswers: answers,
        psychometricTimePenalty: timePenalty
      };

      setFinalResults(finalResults);
      setCurrentStep("results");
      
      toast({
        title: "Assessment Complete!",
        description: `Your final credit score is ${scores.final.toFixed(1)}/10`,
      });
      
    } catch (error) {
      console.error("Error completing assessment:", error);
      toast({
        title: "Assessment Error",
        description: "There was an error processing your assessment.",
        variant: "destructive",
      });
    }
  };

  const getStepProgress = () => {
    switch (currentStep) {
      case "essential": return 33;
      case "psychometric": return 66;
      case "results": return 100;
      default: return 0;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case "essential": return "Enhanced Financial Assessment";
      case "psychometric": return "Psychometric Assessment";
      case "results": return "Your Credit Assessment Results";
      default: return "Assessment";
    }
  };

  const handleRestart = () => {
    setCurrentStep("essential");
    setEssentialData(null);
    setPsychometricAnswers([]);
    setPsychometricTimePenalty(false);
    setFinalResults(null);
  };

  const handleGoBack = () => {
    if (currentStep === "psychometric") {
      setCurrentStep("essential");
    } else if (currentStep === "results") {
      setCurrentStep("psychometric");
    } else {
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Progress */}
        <div className="mb-8 fade-in">
          <div className="flex items-center justify-between mb-6">
            <Button 
              variant="outline" 
              onClick={handleGoBack}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 border-gray-200 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              {currentStep === "essential" ? "Back to Demo" : "Previous Step"}
            </Button>
            
            {currentStep === "results" && (
              <Button 
                variant="outline" 
                onClick={handleRestart}
                className="flex items-center gap-2 bg-white hover:bg-gray-50 border-gray-200 shadow-sm"
              >
                Start New Assessment
              </Button>
            )}
          </div>

          <div className="text-center mb-8">
            <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              {getStepTitle()}
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {currentStep === "essential" && "Complete the comprehensive form below with your financial details"}
              {currentStep === "psychometric" && "Answer 30 questions to assess your financial personality"}
              {currentStep === "results" && "Comprehensive analysis based on our enhanced 6-layer scoring system"}
            </p>
          </div>

          {/* Progress Indicator */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg mb-8">
            <CardContent className="p-6">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                <div className="flex items-center space-x-8">
                  <div className={`flex items-center gap-2 ${currentStep === "essential" ? "text-blue-600 font-medium" : "text-green-600"}`}>
                    {currentStep === "essential" ? <User className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                    <span className="font-medium">Enhanced Form</span>
                  </div>
                  <div className={`flex items-center gap-2 ${currentStep === "psychometric" ? "text-blue-600 font-medium" : currentStep === "results" ? "text-green-600" : "text-gray-400"}`}>
                    {currentStep === "results" ? <CheckCircle className="h-5 w-5" /> : <Brain className="h-5 w-5" />}
                    <span className="font-medium">Psychometric Test</span>
                  </div>
                  <div className={`flex items-center gap-2 ${currentStep === "results" ? "text-blue-600 font-medium" : "text-gray-400"}`}>
                    <BarChart3 className="h-5 w-5" />
                    <span className="font-medium">Detailed Results</span>
                  </div>
                </div>
                <span className="text-lg font-semibold text-blue-600">{getStepProgress()}% Complete</span>
              </div>
              <Progress value={getStepProgress()} className="w-full h-3" />
            </CardContent>
          </Card>
        </div>

        {/* Step Content */}
        {currentStep === "essential" && (
          <EssentialInfoForm onComplete={handleEssentialInfoComplete} />
        )}

        {currentStep === "psychometric" && (
          <PsychometricAssessment 
            onComplete={handlePsychometricComplete}
            onCancel={() => setCurrentStep("essential")}
          />
        )}

        {currentStep === "results" && finalResults && (
          <ScoreBreakdownV2
            data={finalResults.essentialData}
            psychometricScore={finalResults.scores.psychometric}
            psychometricTimePenalty={finalResults.psychometricTimePenalty}
            finalScore={finalResults.scores.final}
          />
        )}

        {/* Loading States */}
        {(createUserMutation.isPending || createAssessmentMutation.isPending) && (
          <Card className="max-w-md mx-auto bg-white/70 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-10 text-center">
              <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-6"></div>
              <p className="text-gray-700 text-lg font-medium">
                {createUserMutation.isPending ? "Creating your profile..." : "Processing assessment..."}
              </p>
              <p className="text-gray-500 text-sm mt-2">This may take a few moments</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

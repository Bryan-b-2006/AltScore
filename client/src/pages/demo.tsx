/**
 * Updated AltScore Demo Page with Complete 3-Layer Scoring Engine
 * Features both Demo Mode (10 profiles) and Manual Mode (full assessment)
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { demoProfilesV2, DemoProfileV2, calculateDemoScoringV2, DemoScoringV2 } from '@/lib/demo-profiles-v2';
import PsychometricAssessment from '@/components/psychometric-assessment';
import ScoreBreakdownDetailed from '@/components/score-breakdown-detailed';
import { EssentialInfoForm } from '@/components/essential-info-form';
import { 
  User, 
  Brain, 
  Zap, 
  Target, 
  Play, 
  Settings, 
  ArrowRight,
  Users,
  FileText,
  Calculator
} from 'lucide-react';

type DemoMode = 'selection' | 'profile-details' | 'calculation' | 'results';

export default function Demo() {
  const [activeTab, setActiveTab] = useState<'demo' | 'manual'>('demo');
  
  // Demo Mode State
  const [demoMode, setDemoMode] = useState<DemoMode>('selection');
  const [selectedProfile, setSelectedProfile] = useState<DemoProfileV2 | null>(null);
  const [showCalculationSteps, setShowCalculationSteps] = useState(false);
  const [demoResult, setDemoResult] = useState<DemoScoringV2 | null>(null);

  const handleDemoProfileSelect = (profile: DemoProfileV2) => {
    setSelectedProfile(profile);
    setDemoMode('profile-details');
  };

  const handleDemoCalculation = async () => {
    if (!selectedProfile) return;
    
    setDemoMode('calculation');
    setShowCalculationSteps(true);
    
    // Simulate step-by-step calculation with delays for demo effect
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Calculate using V2 scoring logic
    const result = calculateDemoScoringV2(selectedProfile);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setDemoResult(result);
    setDemoMode('results');
  };

  const resetDemo = () => {
    setDemoMode('selection');
    setSelectedProfile(null);
    setDemoResult(null);
    setShowCalculationSteps(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">
            AltScore Credit Risk Assessment
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience India's most advanced 3-layer credit scoring model combining traditional behavior analysis, 
            psychometric assessment, and AI-powered risk prediction.
          </p>
          
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Traditional Model</span>
            </div>
            <div className="flex items-center space-x-2">
              <Brain className="h-4 w-4" />
              <span>Psychometric Model</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>AI Model</span>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span>Score Fusion</span>
            </div>
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'demo' | 'manual')}>
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
            <TabsTrigger value="demo" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Demo Mode</span>
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Manual Mode</span>
            </TabsTrigger>
          </TabsList>

          {/* Demo Mode */}
          <TabsContent value="demo" className="space-y-6">
            {demoMode === 'selection' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Play className="h-5 w-5" />
                    <span>Choose a Demo Profile</span>
                  </CardTitle>
                  <CardDescription>
                    Select from 10 comprehensive profiles showcasing different scoring scenarios
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {demoProfilesV2.map((profile) => (
                      <Card key={profile.id} className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-semibold">{profile.name}</h3>
                              <p className="text-sm text-gray-600">{profile.employmentType}, Age {profile.age}</p>
                            </div>
                            <Badge className={`
                              ${profile.expectedCategory === 'Excellent' ? 'bg-green-100 text-green-800' :
                                profile.expectedCategory === 'Safe' ? 'bg-blue-100 text-blue-800' :
                                profile.expectedCategory === 'Monitor' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'}
                            `}>
                              {profile.expectedCategory}
                            </Badge>
                          </div>
                          
                          <p className="text-xs text-gray-500 mb-3">{profile.description}</p>
                          
                          <div className="space-y-2">
                            {profile.keyHighlights.slice(0, 3).map((highlight, idx) => (
                              <div key={idx} className="text-xs flex items-center space-x-1">
                                <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                                <span>{highlight}</span>
                              </div>
                            ))}
                          </div>
                          
                          <Button 
                            className="w-full mt-4" 
                            size="sm"
                            onClick={() => handleDemoProfileSelect(profile)}
                          >
                            View Full Breakdown
                            <ArrowRight className="h-3 w-3 ml-2" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {demoMode === 'profile-details' && selectedProfile && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <User className="h-5 w-5" />
                          <span>{selectedProfile.name}</span>
                        </CardTitle>
                        <CardDescription>
                          {selectedProfile.city}, {selectedProfile.state} • {selectedProfile.employmentType} • Expected: {selectedProfile.expectedCategory}
                        </CardDescription>
                      </div>
                      <Button variant="outline" onClick={resetDemo}>
                        Back to Selection
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Alert>
                      <FileText className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Profile Overview:</strong> {selectedProfile.description}
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-4">
                      <h3 className="font-medium">Key Highlights:</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {selectedProfile.keyHighlights.map((highlight, idx) => (
                          <div key={idx} className="flex items-center space-x-2 text-sm">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span>{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-center pt-4">
                      <Button size="lg" onClick={handleDemoCalculation}>
                        <Calculator className="h-4 w-4 mr-2" />
                        Calculate AltScore
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {demoMode === 'calculation' && (
              <Card className="text-center">
                <CardContent className="py-12">
                  <div className="space-y-6">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold">Calculating AltScore...</h3>
                      <p className="text-gray-600">Processing through all three scoring models</p>
                    </div>
                    <div className="flex justify-center space-x-8 text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-blue-500" />
                        <span>Traditional</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Brain className="h-4 w-4 text-purple-500" />
                        <span>Psychometric</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        <span>AI Model</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {demoMode === 'results' && demoResult && selectedProfile && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">AltScore V2 Results - {selectedProfile.name}</h2>
                  <Button variant="outline" onClick={resetDemo}>
                    Try Another Profile
                  </Button>
                </div>
                
                {/* Final Score Display */}
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="text-6xl font-bold text-blue-600">
                        {demoResult.finalScore.toFixed(1)}
                      </div>
                      <Badge className={`text-lg px-6 py-2 ${
                        selectedProfile.expectedCategory === 'Excellent' ? 'bg-green-100 text-green-800' :
                        selectedProfile.expectedCategory === 'Safe' ? 'bg-blue-100 text-blue-800' :
                        selectedProfile.expectedCategory === 'Monitor' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {selectedProfile.expectedCategory}
                      </Badge>
                      <p className="text-gray-600">
                        {selectedProfile.expectedCategory === 'Excellent' && 'Very low risk. Suitable for instant approval, high limits.'}
                        {selectedProfile.expectedCategory === 'Safe' && 'Good profile. Eligible for standard loans with favourable terms.'}
                        {selectedProfile.expectedCategory === 'Monitor' && 'Moderate risk. Needs manual review or reduced limits.'}
                        {selectedProfile.expectedCategory === 'High Risk' && 'Poor profile. High default probability, consider rejection.'}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* V2 Score Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>V2 Scoring Breakdown</CardTitle>
                    <CardDescription>Component scores and weighted contributions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Component Scores */}
                      <div className="space-y-4">
                        <h3 className="font-semibold">Component Scores (0-100)</h3>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Basic KYC</span>
                            <span className="font-medium">{demoResult.basicKyc.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Financial Behaviour</span>
                            <span className="font-medium">{demoResult.financialBehaviour.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Employment & Attendance</span>
                            <span className="font-medium">{demoResult.employmentAttendance.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Assets & Lifestyle</span>
                            <span className="font-medium">{demoResult.assetsLifestyle.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Risk Factors</span>
                            <span className="font-medium">{demoResult.riskFactors.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Psychometric</span>
                            <span className="font-medium">{demoResult.psychometric.toFixed(1)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Weighted Contributions */}
                      <div className="space-y-4">
                        <h3 className="font-semibold">Weighted Contributions</h3>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Basic KYC (10%)</span>
                            <span className="font-medium">{demoResult.weightedBreakdown.basicKyc.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Financial Behaviour (30%)</span>
                            <span className="font-medium">{demoResult.weightedBreakdown.financialBehaviour.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Employment (20%)</span>
                            <span className="font-medium">{demoResult.weightedBreakdown.employmentAttendance.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Assets (10%)</span>
                            <span className="font-medium">{demoResult.weightedBreakdown.assetsLifestyle.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Risk Factors (10%)</span>
                            <span className="font-medium">{demoResult.weightedBreakdown.riskFactors.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Psychometric (30%)</span>
                            <span className="font-medium">{demoResult.weightedBreakdown.psychometric.toFixed(2)}</span>
                          </div>
                          <div className="border-t pt-2 mt-2">
                            <div className="flex justify-between items-center font-semibold">
                              <span>Final Score</span>
                              <span className="text-blue-600">{demoResult.finalScore.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Manual Mode */}
          <TabsContent value="manual" className="space-y-6">
            <Card className="max-w-4xl mx-auto text-center">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2 text-2xl">
                  <FileText className="h-6 w-6" />
                  Enhanced Manual Assessment
                </CardTitle>
                <CardDescription className="text-lg">
                  Complete comprehensive 5-section form with new ML integration and psychometric timer logic
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="font-semibold text-blue-700 mb-2">✨ Enhanced Form</div>
                    <ul className="text-blue-600 space-y-1">
                      <li>• Basic Details with Aadhaar/PAN validation</li>
                      <li>• Financial Behaviour analysis</li>
                      <li>• Employment & Education scoring</li>
                      <li>• Assets & Lifestyle assessment</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="font-semibold text-green-700 mb-2">🧠 Smart Psychometric</div>
                    <ul className="text-green-600 space-y-1">
                      <li>• Timer logic with quality penalties</li>
                      <li>• 30 comprehensive questions</li>
                      <li>• Real-time completion tracking</li>
                      <li>• Behavioral pattern analysis</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="font-semibold text-purple-700 mb-2">🤖 New ML Model</div>
                    <ul className="text-purple-600 space-y-1">
                      <li>• 30k synthetic dataset training</li>
                      <li>• RandomForest with fallback</li>
                      <li>• Real-time credit scoring</li>
                      <li>• Enhanced risk prediction</li>
                    </ul>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
                  <h3 className="text-xl font-semibold mb-2">Ready for Enhanced Assessment?</h3>
                  <p className="mb-4">
                    Experience our improved 6-layer scoring system with advanced ML integration, 
                    comprehensive form validation, and intelligent timer-based psychometric analysis.
                  </p>
                  <Button 
                    className="bg-white text-purple-600 hover:bg-gray-100 font-semibold"
                    size="lg"
                    onClick={() => window.location.href = '/manual'}
                  >
                    <ArrowRight className="mr-2 h-5 w-5" />
                    Start Enhanced Assessment
                  </Button>
                </div>
                
                <div className="text-xs text-gray-500 space-y-2">
                  <p><strong>New Features:</strong> Aadhaar/PAN validation, EMI analysis, UPI transaction scoring, asset ownership evaluation, finance app usage tracking, and psychometric completion time penalties.</p>
                  <p><strong>Estimated Time:</strong> 15-20 minutes for comprehensive assessment with 5 sections + 30 psychometric questions.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
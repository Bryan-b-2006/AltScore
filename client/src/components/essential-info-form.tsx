import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, User, DollarSign, MapPin, Briefcase, GraduationCap, CreditCard, Home, Car, Smartphone, IdCard, TrendingUp, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Enhanced schema with all new V2 sections
const essentialInfoSchema = z.object({
  // 1️⃣ Basic Details
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  age: z.number().min(18, "Age must be at least 18").max(65, "Age must be 65 or below"),
  gender: z.string().min(1, "Please select gender"),
  monthlyIncome: z.number().min(1, "Monthly income must be greater than 0"),
  aadhaarNumber: z.string()
    .length(12, "Aadhaar number must be exactly 12 digits")
    .regex(/^[2-9][0-9]{11}$/, "Invalid Aadhaar format (first digit must be 2-9)"),
  panNumber: z.string()
    .length(10, "PAN number must be exactly 10 characters")
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN format (e.g., ABCDE1234F)"),
  
  // 2️⃣ Financial Behaviour
  monthlyExpenses: z.number().min(1, "Monthly expenses must be greater than 0"),
  hasEmi: z.string().min(1, "Please select EMI status"),
  emiAmount: z.number().min(0, "EMI amount cannot be negative"),
  upiTransactionsPerMonth: z.number().min(0, "UPI transactions cannot be negative"),
  billPaymentHistory: z.string().min(1, "Please select bill payment history"),
  
  // 3️⃣ Employment & Attendance
  employmentType: z.string().min(1, "Please select employment type"),
  yearsExperience: z.number().min(0, "Years of experience cannot be negative"),
  officeAttendance: z.number().min(0, "Attendance cannot be negative").max(100, "Attendance cannot exceed 100%"),
  employmentStability: z.string().min(1, "Please select employment stability"),
  
  // 4️⃣ Assets & Lifestyle
  ownsHouse: z.string().min(1, "Please select house ownership"),
  ownsCar: z.string().min(1, "Please select car ownership"),
  paidSubscriptions: z.number().min(0, "Subscriptions cannot be negative").max(20, "Please enter a realistic number"),
  entertainmentSpend: z.number().min(0, "Entertainment spend cannot be negative"),
  
  // 5️⃣ Risk Factors
  gamblingHistory: z.string().min(1, "Please select gambling history"),
  highRiskLoans: z.string().min(1, "Please select high-risk loan history"),
});

type EssentialInfoData = z.infer<typeof essentialInfoSchema>;

interface EssentialInfoFormProps {
  onComplete: (data: EssentialInfoData & { mlPrediction: any }) => void;
}

export function EssentialInfoForm({ onComplete }: EssentialInfoFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<EssentialInfoData>({
    resolver: zodResolver(essentialInfoSchema),
    defaultValues: {
      fullName: "",
      age: 25,
      gender: "",
      monthlyIncome: 50000,
      aadhaarNumber: "",
      panNumber: "",
      monthlyExpenses: 30000,
      hasEmi: "",
      emiAmount: 0,
      upiTransactionsPerMonth: 30,
      billPaymentHistory: "",
      employmentType: "",
      yearsExperience: 2,
      officeAttendance: 80,
      employmentStability: "",
      ownsHouse: "",
      ownsCar: "",
      paidSubscriptions: 3,
      entertainmentSpend: 5000,
      gamblingHistory: "",
      highRiskLoans: "",
    }
  });

  const watchHasEmi = form.watch("hasEmi");

  const onSubmit = async (data: EssentialInfoData) => {
    setIsSubmitting(true);
    
    try {
      // Call ML model V2 prediction API
      const mlResponse = await fetch("/api/ml-predict-v2", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: data.fullName,
          age: data.age,
          gender: data.gender,
          monthlyIncome: data.monthlyIncome,
          monthlyExpenses: data.monthlyExpenses,
          emiAmount: data.emiAmount,
          upiTransactionsPerMonth: data.upiTransactionsPerMonth,
          billPaymentHistory: data.billPaymentHistory,
          employmentType: data.employmentType,
          yearsExperience: data.yearsExperience,
          officeAttendance: data.officeAttendance,
          employmentStability: data.employmentStability,
          ownsHouse: data.ownsHouse,
          ownsCar: data.ownsCar,
          paidSubscriptions: data.paidSubscriptions,
          entertainmentSpend: data.entertainmentSpend,
          gamblingHistory: data.gamblingHistory,
          highRiskLoans: data.highRiskLoans,
          // Document validation flags
          aadhaarValid: data.aadhaarNumber.length === 12 && /^[2-9][0-9]{11}$/.test(data.aadhaarNumber),
          panValid: data.panNumber.length === 10 && /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(data.panNumber),
          // Default psychometric score (will be updated after test)
          psychometricScore: 5.0
        })
      });

      const mlPrediction = await mlResponse.json();
      
      if (mlPrediction.error) {
        toast({
          title: "ML Model Notice",
          description: mlPrediction.error + " - Using fallback prediction.",
          variant: "default"
        });
      } else {
        toast({
          title: "✅ AI Assessment Complete",
          description: `Initial AI Score: ${mlPrediction.credit_score}/10 (Confidence: ${(mlPrediction.confidence * 100).toFixed(0)}%)`,
          variant: "default"
        });
      }

      // Pass data and ML prediction to parent
      onComplete({ ...data, mlPrediction });
      
    } catch (error) {
      console.error("Failed to get ML prediction:", error);
      toast({
        title: "⚠️ AI Service Notice",
        description: "Using fallback scoring engine. Assessment will proceed normally.",
        variant: "default"
      });
      
      // Provide fallback prediction
      onComplete({ 
        ...data, 
        mlPrediction: { 
          credit_score: 5.0, 
          confidence: 0.5, 
          component_scores: {},
          error: "ML service unavailable - using rule-based scoring" 
        } 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="max-w-6xl mx-auto shadow-lg border-0 bg-white">
      <CardHeader className="text-center bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
        <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-gray-800">
          <TrendingUp className="h-8 w-8 text-blue-600" />
          AltScore V2 Enhanced Assessment
        </CardTitle>
        <p className="text-gray-600 mt-2 text-lg">Complete 6-section assessment for comprehensive credit evaluation</p>
      </CardHeader>
      <CardContent className="p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* 1️⃣ Basic Details */}
            <Card className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl text-blue-800">
                  <User className="h-6 w-6" />
                  1️⃣ Basic Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Full Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Age (18-65) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            inputMode="numeric"
                            pattern="[0-9]*"
                            placeholder="25" 
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^0-9]/g, '');
                              if (value === '') {
                                field.onChange('');
                              } else {
                                // Allow any numeric input, validation will happen on form submit
                                const num = parseInt(value);
                                field.onChange(num);
                              }
                            }}
                            value={field.value === 0 ? '' : field.value.toString()}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Gender *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="monthlyIncome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Monthly Income (₹) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            inputMode="numeric"
                            pattern="[0-9]*"
                            placeholder="50000" 
                            {...field}
                            onChange={(e) => {
                              // Only allow numbers
                              const value = e.target.value.replace(/[^0-9]/g, '');
                              // Update the field with the numeric value
                              field.onChange(value === '' ? 0 : parseInt(value));
                            }}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="aadhaarNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Aadhaar Number (12 digits) *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="234567890123" 
                            maxLength={12}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-green-600">✅ Format validation only - NOT stored for privacy</p>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="panNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PAN Number (ABCDE1234F) *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="ABCDE1234F" 
                            maxLength={10}
                            style={{ textTransform: 'uppercase' }}
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 2️⃣ Financial Behaviour */}
            <Card className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl text-green-800">
                  <DollarSign className="h-6 w-6" />
                  2️⃣ Financial Behaviour
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="monthlyExpenses"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Monthly Expenses (₹) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            inputMode="numeric"
                            pattern="[0-9]*"
                            placeholder="30000" 
                            {...field}
                            onChange={(e) => {
                              // Only allow numbers
                              const value = e.target.value.replace(/[^0-9]/g, '');
                              // Update the field with the numeric value
                              field.onChange(value === '' ? 0 : parseInt(value));
                            }}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hasEmi"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Any EMIs? *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Yes" id="emi-yes" />
                              <Label htmlFor="emi-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="emi-no" />
                              <Label htmlFor="emi-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {watchHasEmi === "Yes" && (
                    <FormField
                      control={form.control}
                      name="emiAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>EMI Amount (₹) *</FormLabel>
                          <FormControl>
                            <Input 
                              type="text" 
                              inputMode="numeric"
                              pattern="[0-9]*" 
                              placeholder="15000" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="upiTransactionsPerMonth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Avg. UPI Transactions/Month *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" inputMode="numeric" pattern="[0-9]*" 
                            placeholder="30" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="billPaymentHistory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bill Payment History *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="On-time" id="payment-ontime" />
                              <Label htmlFor="payment-ontime">On-time</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Delayed" id="payment-delayed" />
                              <Label htmlFor="payment-delayed">Delayed</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 3️⃣ Employment & Attendance */}
            <Card className="border-2 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-purple-700">
                  <Briefcase className="h-5 w-5" />
                  3️⃣ Employment & Attendance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="employmentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employment Type *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select employment type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Salaried">Salaried</SelectItem>
                            <SelectItem value="Self-Employed">Self-Employed</SelectItem>
                            <SelectItem value="Student">Student</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="yearsExperience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" inputMode="numeric" pattern="[0-9]*" 
                            placeholder="2" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="officeAttendance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Avg. Office Attendance (%) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" inputMode="numeric" pattern="[0-9]*" 
                            placeholder="80" 
                            min="0"
                            max="100"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-gray-500">For students: class attendance %</p>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="employmentStability"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employment Stability *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Stable" id="stability-stable" />
                              <Label htmlFor="stability-stable">Stable</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Frequent job changes" id="stability-changes" />
                              <Label htmlFor="stability-changes">Frequent changes</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 4️⃣ Assets & Lifestyle */}
            <Card className="border-2 border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-orange-700">
                  <Home className="h-5 w-5" />
                  4️⃣ Assets & Lifestyle
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="ownsHouse"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Own House? *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Yes" id="house-yes" />
                              <Label htmlFor="house-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="house-no" />
                              <Label htmlFor="house-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ownsCar"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Own Car? *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Yes" id="car-yes" />
                              <Label htmlFor="car-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="car-no" />
                              <Label htmlFor="car-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="paidSubscriptions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Paid Subscriptions (Netflix, Prime, etc.) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" inputMode="numeric" pattern="[0-9]*" 
                            placeholder="3" 
                            min="0"
                            max="20"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="entertainmentSpend"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Avg. Monthly Entertainment Spend (₹) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" inputMode="numeric" pattern="[0-9]*" 
                            placeholder="5000" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 5️⃣ Risk Factors */}
            <Card className="border-2 border-red-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  5️⃣ Risk Factors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="gamblingHistory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gambling websites/apps used? *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Yes" id="gambling-yes" />
                              <Label htmlFor="gambling-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="gambling-no" />
                              <Label htmlFor="gambling-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="highRiskLoans"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Any high-risk loans taken? *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Yes" id="loans-yes" />
                              <Label htmlFor="loans-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="loans-no" />
                              <Label htmlFor="loans-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-gray-500">Payday loans, cryptocurrency loans, etc.</p>
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5" 
              size="lg" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running AI Assessment...
                </>
              ) : (
                "Continue to Psychometric Test →"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

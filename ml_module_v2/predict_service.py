"""
AltScore V2 - Prediction Service
Serves the trained model for credit risk predictions
"""

import joblib
import pandas as pd
import numpy as np
import json
import sys
import os
from typing import Dict, Any

class AltScoreV2Predictor:
    def __init__(self):
        self.model_package = None
        self.is_loaded = False
        
    def load_model(self):
        """Load the trained model package"""
        model_path = os.path.join(os.path.dirname(__file__), 'models', 'model_v2.pkl')
        
        if not os.path.exists(model_path):
            print(f"❌ Model not found at {model_path}", file=sys.stderr)
            return False
        
        try:
            print("📦 Loading AltScore V2 model...", file=sys.stderr)
            self.model_package = joblib.load(model_path)
            self.is_loaded = True
            print("✅ Model loaded successfully!", file=sys.stderr)
            print(f"📊 Model version: {self.model_package.get('version', 'unknown')}", file=sys.stderr)
            print(f"🎯 Test R²: {self.model_package.get('test_r2', 'unknown'):.4f}", file=sys.stderr)
            return True
        except Exception as e:
            print(f"❌ Error loading model: {str(e)}", file=sys.stderr)
            return False
    
    def preprocess_input(self, form_data: Dict[str, Any]) -> pd.DataFrame:
        """
        Preprocess form data to match training format
        """
        # Map form data to model features
        processed_data = {
            'Age': int(form_data.get('age', 30)),
            'Monthly_Income': float(form_data.get('monthlyIncome', 50000)),
            'Monthly_Expenses': float(form_data.get('monthlyExpenses', 30000)),
            'EMI_Amount': float(form_data.get('emiAmount', 0)),
            'UPI_Transactions': int(form_data.get('upiTransactionsPerMonth', 20)),
            'Bill_Payment_History': form_data.get('billPaymentHistory', 'On-time'),
            'Employment_Type': form_data.get('employmentType', 'Salaried'),
            'Years_of_Experience': int(form_data.get('yearsExperience', 2)),
            'Office_Attendance': float(form_data.get('officeAttendance', 80)),
            'Employment_Stability': form_data.get('employmentStability', 'Stable'),
            'Own_House': form_data.get('ownsHouse', 'No'),
            'Own_Car': form_data.get('ownsCar', 'No'),
            'Paid_Subscriptions': int(form_data.get('paidSubscriptions', 2)),
            'Entertainment_Spend': float(form_data.get('entertainmentSpend', 5000)),
            'Gambling_History': form_data.get('gamblingHistory', 'No'),
            'High_Risk_Loans': form_data.get('highRiskLoans', 'No'),
            'Psychometric_Score': float(form_data.get('psychometricScore', 5.0)),
            'Aadhaar_Valid': 1 if form_data.get('aadhaarValid', False) else 0,
            'PAN_Valid': 1 if form_data.get('panValid', False) else 0
        }
        
        # Convert to DataFrame
        df = pd.DataFrame([processed_data])
        
        # Apply label encoding for categorical variables
        label_encoders = self.model_package['label_encoders']
        categorical_columns = ['Bill_Payment_History', 'Employment_Type', 'Employment_Stability', 
                              'Own_House', 'Own_Car', 'Gambling_History', 'High_Risk_Loans']
        
        for col in categorical_columns:
            if col in df.columns and col in label_encoders:
                try:
                    # Handle unseen categories
                    le = label_encoders[col]
                    value = df[col].iloc[0]
                    if value in le.classes_:
                        df[col] = le.transform([value])
                    else:
                        # Use most common class for unseen values
                        df[col] = le.transform([le.classes_[0]])
                except Exception:
                    df[col] = 0  # Default fallback
        
        # Create engineered features (same as training)
        df['Income_to_Expense_Ratio'] = df['Monthly_Income'] / (df['Monthly_Expenses'] + 1)
        df['EMI_to_Income_Ratio'] = df['EMI_Amount'] / (df['Monthly_Income'] + 1)
        df['Savings_Rate'] = (df['Monthly_Income'] - df['Monthly_Expenses']) / (df['Monthly_Income'] + 1)
        df['UPI_per_Income'] = df['UPI_Transactions'] / (df['Monthly_Income'] / 1000 + 1)
        df['Total_Assets'] = df['Own_House'] + df['Own_Car']
        df['Risk_Flags'] = df['Gambling_History'] + df['High_Risk_Loans']
        df['Document_Score'] = df['Aadhaar_Valid'] + df['PAN_Valid']
        
        # Apply scaling
        scaler = self.model_package['scaler']
        feature_columns = self.model_package['feature_columns']
        
        # Ensure all required features are present
        for col in feature_columns:
            if col not in df.columns:
                df[col] = 0  # Default value for missing features
        
        # Select and order features correctly
        df = df[feature_columns]
        
        # Apply scaling
        df_scaled = pd.DataFrame(
            scaler.transform(df),
            columns=df.columns,
            index=df.index
        )
        
        return df_scaled
    
    def calculate_component_scores(self, form_data: Dict[str, Any]) -> Dict[str, float]:
        """
        Calculate individual component scores based on the defined weights
        """
        scores = {}
        
        # 1. Basic KYC (10% weight)
        aadhaar_valid = form_data.get('aadhaarValid', False)
        pan_valid = form_data.get('panValid', False)
        
        kyc_score = 0
        if aadhaar_valid:
            kyc_score += 40
        if pan_valid:
            kyc_score += 40
        if aadhaar_valid and pan_valid:
            kyc_score += 20  # Trust bonus
        
        scores['basic_kyc'] = min(kyc_score, 100)
        
        # 2. Financial Behaviour (25% weight)
        monthly_income = float(form_data.get('monthlyIncome', 50000))
        monthly_expenses = float(form_data.get('monthlyExpenses', 30000))
        emi_amount = float(form_data.get('emiAmount', 0))
        upi_transactions = int(form_data.get('upiTransactionsPerMonth', 20))
        bill_payment = form_data.get('billPaymentHistory', 'On-time')
        
        financial_score = 50  # Base score
        
        # Income level
        if monthly_income >= 100000:
            financial_score += 20
        elif monthly_income >= 75000:
            financial_score += 15
        elif monthly_income >= 50000:
            financial_score += 10
        elif monthly_income < 30000:
            financial_score -= 10
        
        # Expense ratio
        expense_ratio = monthly_expenses / max(monthly_income, 1)
        if expense_ratio < 0.6:
            financial_score += 15
        elif expense_ratio > 0.9:
            financial_score -= 15
        
        # EMI burden
        if emi_amount > 0:
            emi_ratio = emi_amount / max(monthly_income, 1)
            if emi_ratio > 0.5:
                financial_score -= 20
            elif emi_ratio > 0.3:
                financial_score -= 10
        
        # UPI transactions
        if upi_transactions >= 50:
            financial_score += 10
        elif upi_transactions < 10:
            financial_score -= 5
        
        # Bill payment history
        if bill_payment == 'On-time':
            financial_score += 15
        else:
            financial_score -= 15
        
        scores['financial_behaviour'] = max(0, min(financial_score, 100))
        
        # 3. Employment & Attendance (15% weight)
        employment_type = form_data.get('employmentType', 'Salaried')
        years_experience = int(form_data.get('yearsExperience', 2))
        office_attendance = float(form_data.get('officeAttendance', 80))
        employment_stability = form_data.get('employmentStability', 'Stable')
        
        employment_score = 50
        
        if employment_type == 'Salaried':
            employment_score += 20
        elif employment_type == 'Student':
            employment_score -= 10
        
        if years_experience >= 5:
            employment_score += 15
        elif years_experience >= 2:
            employment_score += 10
        
        if office_attendance >= 90:
            employment_score += 10
        elif office_attendance < 60:
            employment_score -= 15
        
        if employment_stability == 'Stable':
            employment_score += 10
        else:
            employment_score -= 15
        
        scores['employment_attendance'] = max(0, min(employment_score, 100))
        
        # 4. Subscriptions & Lifestyle (10% weight)
        paid_subscriptions = int(form_data.get('paidSubscriptions', 2))
        entertainment_spend = float(form_data.get('entertainmentSpend', 5000))
        
        lifestyle_score = 60
        
        if 2 <= paid_subscriptions <= 5:
            lifestyle_score += 20
        elif paid_subscriptions > 8:
            lifestyle_score -= 10  # Too many subscriptions
        
        entertainment_ratio = entertainment_spend / max(monthly_income, 1)
        if entertainment_ratio > 0.2:
            lifestyle_score -= 20  # Overspending on entertainment
        elif entertainment_ratio < 0.05:
            lifestyle_score += 10
        
        scores['lifestyle_subscriptions'] = max(0, min(lifestyle_score, 100))
        
        # 5. Risk Factors (15% weight)
        gambling_history = form_data.get('gamblingHistory', 'No')
        high_risk_loans = form_data.get('highRiskLoans', 'No')
        
        risk_score = 80  # Start high, deduct for risks
        
        if gambling_history == 'Yes':
            risk_score -= 30
        
        if high_risk_loans == 'Yes':
            risk_score -= 25
        
        scores['risk_factors'] = max(0, min(risk_score, 100))
        
        # 6. Assets (5% weight)
        owns_house = form_data.get('ownsHouse', 'No')
        owns_car = form_data.get('ownsCar', 'No')
        
        asset_score = 30
        
        if owns_house == 'Yes':
            asset_score += 40
        if owns_car == 'Yes':
            asset_score += 30
        
        scores['assets'] = max(0, min(asset_score, 100))
        
        # 7. Psychometric Score (20% weight) - Already 0-10, convert to 0-100
        psychometric_score = float(form_data.get('psychometricScore', 5.0))
        scores['psychometric'] = psychometric_score * 10
        
        return scores
    
    def predict_score(self, form_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate credit score prediction
        """
        if not self.is_loaded:
            return {
                'error': 'Model not loaded',
                'credit_score': 5.0,
                'confidence': 0.3
            }
        
        try:
            # Calculate component scores
            component_scores = self.calculate_component_scores(form_data)
            
            # Calculate weighted final score
            weights = {
                'basic_kyc': 0.10,
                'financial_behaviour': 0.25,
                'employment_attendance': 0.15,
                'lifestyle_subscriptions': 0.10,
                'risk_factors': 0.15,
                'assets': 0.05,
                'psychometric': 0.20
            }
            
            weighted_score = sum(component_scores[component] * weights[component] for component in weights)
            
            # Convert to 0-10 scale
            final_score = weighted_score / 10.0
            
            # Apply ML model prediction for refinement
            try:
                processed_df = self.preprocess_input(form_data)
                ml_prediction = self.model_package['model'].predict(processed_df)[0]
                
                # Blend rule-based and ML predictions (70% rule-based, 30% ML)
                final_score = 0.7 * final_score + 0.3 * ml_prediction
            except Exception as e:
                print(f"⚠️ ML prediction failed, using rule-based score: {str(e)}", file=sys.stderr)
            
            # Apply final clamping
            final_score = max(0.5, min(9.8, final_score))
            
            # Calculate confidence
            confidence = self.calculate_confidence(form_data, component_scores)
            
            return {
                'credit_score': round(final_score, 2),
                'confidence': confidence,
                'component_scores': component_scores,
                'model_version': 'v2.0',
                'error': None
            }
            
        except Exception as e:
            print(f"❌ Prediction error: {str(e)}", file=sys.stderr)
            return {
                'error': str(e),
                'credit_score': 5.0,
                'confidence': 0.3
            }
    
    def calculate_confidence(self, form_data: Dict[str, Any], component_scores: Dict[str, float]) -> float:
        """Calculate prediction confidence"""
        confidence_factors = []
        
        # Data completeness
        required_fields = ['monthlyIncome', 'monthlyExpenses', 'employmentType', 'billPaymentHistory']
        completeness = sum(1 for field in required_fields if form_data.get(field)) / len(required_fields)
        confidence_factors.append(completeness)
        
        # Document verification
        doc_score = (form_data.get('aadhaarValid', False) + form_data.get('panValid', False)) / 2
        confidence_factors.append(doc_score)
        
        # Income level (higher income = more reliable data)
        income = float(form_data.get('monthlyIncome', 50000))
        income_confidence = min(1.0, income / 100000)
        confidence_factors.append(income_confidence)
        
        # Employment stability
        employment_stability = 0.8 if form_data.get('employmentStability') == 'Stable' else 0.4
        confidence_factors.append(employment_stability)
        
        # Risk flags (fewer risks = higher confidence)
        risk_flags = (form_data.get('gamblingHistory') == 'No') and (form_data.get('highRiskLoans') == 'No')
        confidence_factors.append(0.9 if risk_flags else 0.5)
        
        # Final confidence score
        final_confidence = sum(confidence_factors) / len(confidence_factors)
        return round(max(0.3, min(0.95, final_confidence)), 2)

# Global predictor instance
predictor = AltScoreV2Predictor()

def main():
    """Main prediction service"""
    if len(sys.argv) < 2:
        print("Usage: python predict_service.py '<json_data>'", file=sys.stderr)
        sys.exit(1)
    
    try:
        # Load model
        if not predictor.load_model():
            print(json.dumps({'error': 'Failed to load model', 'credit_score': 5.0, 'confidence': 0.3}))
            sys.exit(1)
        
        # Parse input
        input_data = json.loads(sys.argv[1])
        
        # Generate prediction
        result = predictor.predict_score(input_data)
        
        # Output result
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'error': f'Service error: {str(e)}',
            'credit_score': 5.0,
            'confidence': 0.3
        }
        print(json.dumps(error_result))

if __name__ == "__main__":
    main()

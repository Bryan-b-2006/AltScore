#!/usr/bin/env python3
"""Test script for V2 ML prediction service"""
import json
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml_module_v2'))
from predict_service import AltScoreV2Predictor

def test_v2_prediction():
    """Test the V2 prediction service"""
    
    # Sample test data
    test_data = {
        "fullName": "Rajesh Kumar Sharma",
        "age": 32,
        "gender": "Male",
        "monthlyIncome": 85000,
        "aadhaarNumber": "234567891012",
        "panNumber": "ABCDE1234F",
        "monthlyExpenses": 45000,
        "hasEmi": "Yes",
        "emiAmount": 15000,
        "upiTransactionsPerMonth": 35,
        "billPaymentHistory": "On-time",
        "employmentType": "Salaried",
        "yearsExperience": 6,
        "officeAttendance": 85,
        "employmentStability": "Stable",
        "ownsHouse": "Yes",
        "ownsCar": "No",
        "paidSubscriptions": 4,
        "entertainmentSpend": 8500,
        "gamblingHistory": "No",
        "highRiskLoans": "No"
    }
    
    print("🧪 Testing AltScore V2 ML Prediction Service")
    print("=" * 50)
    
    # Initialize predictor
    predictor = AltScoreV2Predictor()
    
    # Load model
    if not predictor.load_model():
        print("❌ Failed to load model")
        return
    
    # Generate prediction
    result = predictor.predict_score(test_data)
    
    print("📋 INPUT DATA:")
    print(f"  Name: {test_data['fullName']}")
    print(f"  Age: {test_data['age']}")
    print(f"  Income: ₹{test_data['monthlyIncome']:,}")
    print(f"  Employment: {test_data['employmentType']}")
    print(f"  Experience: {test_data['yearsExperience']} years")
    print()
    
    print("🎯 PREDICTION RESULTS:")
    print(f"  Credit Score: {result['credit_score']:.2f}/10")
    print(f"  Confidence: {result['confidence']*100:.1f}%")
    
    if 'component_scores' in result:
        print("\n📊 COMPONENT BREAKDOWN:")
        components = result['component_scores']
        for component, score in components.items():
            print(f"  {component.replace('_', ' ').title()}: {score:.1f}/100")
    
    print("\n✅ V2 ML Service Test Completed Successfully!")
    print(f"📄 Full Result: {json.dumps(result, indent=2)}")

if __name__ == "__main__":
    test_v2_prediction()

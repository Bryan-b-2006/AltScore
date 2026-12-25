#!/usr/bin/env python3
"""
Complete V2 Integration Test - Test the full API workflow
"""
import requests
import json

def test_v2_api_integration():
    """Test the V2 API integration end-to-end"""
    
    # Test data matching the 6-section form
    test_data = {
        "fullName": "Priya Sharma",
        "age": 28,
        "gender": "Female", 
        "monthlyIncome": 95000,
        "aadhaarNumber": "567890123456",
        "panNumber": "FGHIJ5678K",
        "monthlyExpenses": 50000,
        "hasEmi": "Yes",
        "emiAmount": 12000,
        "upiTransactionsPerMonth": 45,
        "billPaymentHistory": "On-time",
        "employmentType": "Salaried",
        "yearsExperience": 5,
        "officeAttendance": 92,
        "employmentStability": "Stable",
        "ownsHouse": "No",
        "ownsCar": "Yes",
        "paidSubscriptions": 3,
        "entertainmentSpend": 9500,
        "gamblingHistory": "No",
        "highRiskLoans": "No"
    }
    
    print("🌐 Testing AltScore V2 API Integration")
    print("=" * 50)
    
    try:
        # Test the V2 ML prediction endpoint
        url = "http://localhost:5000/api/ml-predict-v2"
        
        print("📤 Sending request to:", url)
        print("📋 Test data profile:")
        print(f"  Name: {test_data['fullName']}")
        print(f"  Income: ₹{test_data['monthlyIncome']:,}")
        print(f"  Employment: {test_data['employmentType']}")
        print(f"  Experience: {test_data['yearsExperience']} years")
        print()
        
        response = requests.post(url, json=test_data, timeout=30)
        
        print(f"📡 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ API Response Successful!")
            print()
            print("🎯 CREDIT SCORE RESULTS:")
            print(f"  Final Score: {result.get('credit_score', 'N/A')}/10")
            print(f"  Confidence: {result.get('confidence', 0)*100:.1f}%")
            print(f"  Model Version: {result.get('model_version', 'N/A')}")
            
            if 'component_scores' in result:
                print("\n📊 COMPONENT BREAKDOWN:")
                for component, score in result['component_scores'].items():
                    print(f"  {component.replace('_', ' ').title()}: {score}/100")
            
            print("\n✅ V2 API Integration Test PASSED!")
            return True
            
        else:
            print(f"❌ API Request Failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection Error: Make sure the server is running on localhost:5000")
        return False
    except Exception as e:
        print(f"❌ Test Error: {str(e)}")
        return False

if __name__ == "__main__":
    test_v2_api_integration()

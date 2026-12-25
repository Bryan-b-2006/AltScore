"""
AltScore V2 - Synthetic Dataset Generator
Generates 50,000 rows of synthetic credit risk data for training
"""

import pandas as pd
import numpy as np
import random
from tqdm import tqdm
import os

# Set random seeds for reproducibility
np.random.seed(42)
random.seed(42)

def generate_synthetic_dataset(num_rows=50000):
    """
    Generate synthetic credit risk dataset with 50k rows
    """
    print("🚀 Starting AltScore V2 Dataset Generation...")
    print(f"📊 Generating {num_rows:,} synthetic records...")
    
    data = []
    
    # Progress bar for dataset generation
    for i in tqdm(range(num_rows), desc="Generating Records", unit="rows"):
        # Age: 18-65 with normal distribution around 35
        age = max(18, min(65, int(np.random.normal(35, 12))))
        
        # Monthly Income: Based on age and employment type
        employment_type = random.choice(['Salaried', 'Self-Employed', 'Student'])
        
        if employment_type == 'Student':
            monthly_income = random.randint(0, 25000)
        elif employment_type == 'Self-Employed':
            monthly_income = random.randint(15000, 150000)
        else:  # Salaried
            # Higher income with age and experience
            base_income = 25000 + (age - 22) * 2000
            monthly_income = max(20000, int(np.random.normal(base_income, 20000)))
            monthly_income = min(monthly_income, 200000)
        
        # Monthly Expenses: 50-90% of income typically
        expense_ratio = random.uniform(0.5, 0.9)
        monthly_expenses = max(5000, int(monthly_income * expense_ratio))
        monthly_expenses = min(monthly_expenses, 150000)
        
        # Years of Experience based on age and employment
        if employment_type == 'Student':
            years_experience = 0
        else:
            max_exp = max(0, age - 22)
            years_experience = random.randint(0, min(max_exp, 40))
        
        # EMI Amount: Based on income level
        has_emi = random.choice([True, False])
        if has_emi and monthly_income > 30000:
            # EMI typically 20-40% of income
            emi_ratio = random.uniform(0.15, 0.4)
            emi_amount = int(monthly_income * emi_ratio)
            emi_amount = max(1000, min(emi_amount, 50000))
        else:
            emi_amount = 0
        
        # UPI Transactions: Higher income = more digital transactions
        if monthly_income < 25000:
            upi_transactions = random.randint(0, 50)
        elif monthly_income < 75000:
            upi_transactions = random.randint(20, 120)
        else:
            upi_transactions = random.randint(50, 200)
        
        # Bill Payment History: Higher income = better payment history
        if monthly_income > 50000:
            bill_payment = random.choices(['On-time', 'Delayed'], weights=[0.8, 0.2])[0]
        else:
            bill_payment = random.choices(['On-time', 'Delayed'], weights=[0.6, 0.4])[0]
        
        # Office Attendance: Based on employment type
        if employment_type == 'Salaried':
            office_attendance = random.randint(70, 100)
        elif employment_type == 'Self-Employed':
            office_attendance = random.randint(0, 30)  # Low since they're self-employed
        else:  # Student
            office_attendance = random.randint(60, 95)  # Class attendance
        
        # Employment Stability: Related to years of experience
        if years_experience > 3:
            employment_stability = random.choices(['Stable', 'Frequent job changes'], weights=[0.7, 0.3])[0]
        else:
            employment_stability = random.choices(['Stable', 'Frequent job changes'], weights=[0.4, 0.6])[0]
        
        # Assets based on income and age
        own_house = False
        own_car = False
        
        if monthly_income > 75000 and age > 28:
            own_house = random.choices([True, False], weights=[0.6, 0.4])[0]
        elif monthly_income > 50000 and age > 25:
            own_house = random.choices([True, False], weights=[0.3, 0.7])[0]
        else:
            own_house = random.choices([True, False], weights=[0.1, 0.9])[0]
        
        if monthly_income > 50000 and age > 25:
            own_car = random.choices([True, False], weights=[0.5, 0.5])[0]
        elif monthly_income > 30000:
            own_car = random.choices([True, False], weights=[0.2, 0.8])[0]
        else:
            own_car = random.choices([True, False], weights=[0.05, 0.95])[0]
        
        # Paid Subscriptions: Based on income and age
        if monthly_income > 75000:
            paid_subscriptions = random.randint(3, 10)
        elif monthly_income > 40000:
            paid_subscriptions = random.randint(1, 6)
        else:
            paid_subscriptions = random.randint(0, 3)
        
        # Entertainment Spend: Related to income
        entertainment_ratio = random.uniform(0.05, 0.15)
        entertainment_spend = int(monthly_income * entertainment_ratio)
        entertainment_spend = max(0, min(entertainment_spend, 20000))
        
        # Risk Factors: Lower income = higher risk behavior tendency
        if monthly_income < 30000:
            gambling_history = random.choices([True, False], weights=[0.3, 0.7])[0]
            high_risk_loans = random.choices([True, False], weights=[0.4, 0.6])[0]
        elif monthly_income < 60000:
            gambling_history = random.choices([True, False], weights=[0.15, 0.85])[0]
            high_risk_loans = random.choices([True, False], weights=[0.2, 0.8])[0]
        else:
            gambling_history = random.choices([True, False], weights=[0.05, 0.95])[0]
            high_risk_loans = random.choices([True, False], weights=[0.1, 0.9])[0]
        
        # Psychometric Score: Correlated with education, income, and age
        base_psych = 5.0
        if monthly_income > 75000:
            base_psych += 1.5
        elif monthly_income > 50000:
            base_psych += 1.0
        elif monthly_income < 25000:
            base_psych -= 1.0
        
        if age > 30:
            base_psych += 0.5
        elif age < 25:
            base_psych -= 0.3
        
        if employment_stability == 'Stable':
            base_psych += 0.5
        
        # Add some randomness
        psychometric_score = base_psych + random.uniform(-1.5, 1.5)
        psychometric_score = max(0, min(10, psychometric_score))
        
        # Document Validation (90% have valid docs for higher income)
        if monthly_income > 50000:
            aadhaar_valid = random.choices([1, 0], weights=[0.9, 0.1])[0]
            pan_valid = random.choices([1, 0], weights=[0.85, 0.15])[0]
        else:
            aadhaar_valid = random.choices([1, 0], weights=[0.7, 0.3])[0]
            pan_valid = random.choices([1, 0], weights=[0.6, 0.4])[0]
        
        # Create the record
        record = {
            'Age': age,
            'Monthly_Income': monthly_income,
            'Monthly_Expenses': monthly_expenses,
            'EMI_Amount': emi_amount,
            'UPI_Transactions': upi_transactions,
            'Bill_Payment_History': bill_payment,
            'Employment_Type': employment_type,
            'Years_of_Experience': years_experience,
            'Office_Attendance': office_attendance,
            'Employment_Stability': employment_stability,
            'Own_House': 'Yes' if own_house else 'No',
            'Own_Car': 'Yes' if own_car else 'No',
            'Paid_Subscriptions': paid_subscriptions,
            'Entertainment_Spend': entertainment_spend,
            'Gambling_History': 'Yes' if gambling_history else 'No',
            'High_Risk_Loans': 'Yes' if high_risk_loans else 'No',
            'Psychometric_Score': round(psychometric_score, 2),
            'Aadhaar_Valid': aadhaar_valid,
            'PAN_Valid': pan_valid
        }
        
        data.append(record)
    
    # Convert to DataFrame
    df = pd.DataFrame(data)
    
    print("✅ Dataset generation complete!")
    print(f"📊 Dataset shape: {df.shape}")
    
    # Show dataset statistics
    print("\n📈 Dataset Statistics:")
    print(f"Age range: {df['Age'].min()} - {df['Age'].max()}")
    print(f"Income range: ₹{df['Monthly_Income'].min():,} - ₹{df['Monthly_Income'].max():,}")
    print(f"Employment distribution: {df['Employment_Type'].value_counts().to_dict()}")
    print(f"Average Psychometric Score: {df['Psychometric_Score'].mean():.2f}")
    print(f"Valid Aadhaar: {(df['Aadhaar_Valid'].sum() / len(df) * 100):.1f}%")
    print(f"Valid PAN: {(df['PAN_Valid'].sum() / len(df) * 100):.1f}%")
    
    return df

def save_dataset(df, filename='credit_risk_v2.csv'):
    """Save dataset to CSV file"""
    os.makedirs('data', exist_ok=True)
    filepath = os.path.join('data', filename)
    df.to_csv(filepath, index=False)
    print(f"\n💾 Dataset saved as: {filepath}")
    print(f"📁 File size: {os.path.getsize(filepath) / (1024*1024):.2f} MB")
    
    return filepath

if __name__ == "__main__":
    print("🎯 AltScore V2 - Synthetic Dataset Generator")
    print("=" * 50)
    
    # Generate dataset
    dataset = generate_synthetic_dataset(50000)
    
    # Save dataset
    filepath = save_dataset(dataset)
    
    print("\n🎉 Dataset generation completed successfully!")
    print("Next step: Run train_model.py to train the ML model")

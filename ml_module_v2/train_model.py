"""
AltScore V2 - Model Training Pipeline
Trains RandomForest model on synthetic dataset to predict credit risk scores
"""

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
from tqdm import tqdm
import warnings
warnings.filterwarnings('ignore')

def load_dataset():
    """Load the generated dataset"""
    filepath = os.path.join('data', 'credit_risk_v2.csv')
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Dataset not found at {filepath}. Please run dataset_generator.py first.")
    
    print(f"📂 Loading dataset from {filepath}")
    df = pd.read_csv(filepath)
    print(f"✅ Loaded {len(df):,} records with {len(df.columns)} features")
    return df

def create_target_variable(df):
    """
    Create target variable (risk score) based on multiple factors
    Lower score = higher risk, Higher score = lower risk
    """
    print("🎯 Creating target variable (Credit Risk Score)...")
    
    # Initialize base score
    risk_scores = []
    
    for _, row in tqdm(df.iterrows(), total=len(df), desc="Computing Risk Scores"):
        score = 50.0  # Base score out of 100
        
        # Income factor (25% weight)
        if row['Monthly_Income'] >= 100000:
            score += 15
        elif row['Monthly_Income'] >= 75000:
            score += 12
        elif row['Monthly_Income'] >= 50000:
            score += 8
        elif row['Monthly_Income'] >= 30000:
            score += 4
        elif row['Monthly_Income'] < 20000:
            score -= 8
        
        # Expense ratio factor (15% weight)
        expense_ratio = row['Monthly_Expenses'] / max(row['Monthly_Income'], 1)
        if expense_ratio < 0.6:
            score += 8
        elif expense_ratio < 0.8:
            score += 4
        elif expense_ratio > 0.95:
            score -= 10
        
        # EMI burden factor (10% weight)
        if row['EMI_Amount'] > 0:
            emi_ratio = row['EMI_Amount'] / max(row['Monthly_Income'], 1)
            if emi_ratio < 0.3:
                score += 3
            elif emi_ratio > 0.5:
                score -= 8
            else:
                score -= 2
        else:
            score += 2  # No EMI is slightly positive
        
        # Payment history (15% weight)
        if row['Bill_Payment_History'] == 'On-time':
            score += 10
        else:
            score -= 8
        
        # Employment factors (10% weight)
        if row['Employment_Type'] == 'Salaried':
            score += 6
        elif row['Employment_Type'] == 'Student':
            score -= 3
        
        if row['Employment_Stability'] == 'Stable':
            score += 4
        else:
            score -= 6
        
        # Office attendance (5% weight)
        if row['Office_Attendance'] >= 80:
            score += 3
        elif row['Office_Attendance'] < 50:
            score -= 3
        
        # Assets (10% weight)
        if row['Own_House'] == 'Yes':
            score += 8
        if row['Own_Car'] == 'Yes':
            score += 4
        
        # Risk factors (15% weight)
        if row['Gambling_History'] == 'Yes':
            score -= 12
        if row['High_Risk_Loans'] == 'Yes':
            score -= 8
        
        # Digital behavior (5% weight)
        if row['UPI_Transactions'] >= 50:
            score += 3
        elif row['UPI_Transactions'] < 10:
            score -= 2
        
        # Document validation (5% weight)
        if row['Aadhaar_Valid'] == 1:
            score += 2
        if row['PAN_Valid'] == 1:
            score += 3
        
        # Psychometric influence (integrated separately)
        psych_influence = (row['Psychometric_Score'] - 5) * 2
        score += psych_influence
        
        # Age factor (minor)
        if 25 <= row['Age'] <= 45:
            score += 2
        elif row['Age'] < 22 or row['Age'] > 55:
            score -= 2
        
        # Clamp score to 0-100 range
        score = max(0, min(100, score))
        risk_scores.append(score)
    
    df['Risk_Score_Raw'] = risk_scores
    
    # Convert to 0-10 scale and apply final constraints
    df['Credit_Score_Target'] = df['Risk_Score_Raw'] / 10.0
    
    # Apply final clamping: Min 0.5, Max 9.8
    df['Credit_Score_Target'] = df['Credit_Score_Target'].clip(lower=0.5, upper=9.8)
    
    print(f"✅ Target variable created!")
    print(f"📊 Score distribution: Mean={df['Credit_Score_Target'].mean():.2f}, Std={df['Credit_Score_Target'].std():.2f}")
    print(f"📈 Score range: {df['Credit_Score_Target'].min():.2f} - {df['Credit_Score_Target'].max():.2f}")
    
    return df

def preprocess_features(df):
    """
    Preprocess features for model training
    """
    print("🔧 Preprocessing features...")
    
    # Separate features and target
    feature_columns = [col for col in df.columns if col not in ['Risk_Score_Raw', 'Credit_Score_Target']]
    X = df[feature_columns].copy()
    y = df['Credit_Score_Target'].copy()
    
    # Handle categorical variables
    categorical_columns = ['Bill_Payment_History', 'Employment_Type', 'Employment_Stability', 
                          'Own_House', 'Own_Car', 'Gambling_History', 'High_Risk_Loans']
    
    # Label encoding for categorical variables
    label_encoders = {}
    for col in categorical_columns:
        if col in X.columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
            label_encoders[col] = le
    
    # Create engineered features
    X['Income_to_Expense_Ratio'] = X['Monthly_Income'] / (X['Monthly_Expenses'] + 1)
    X['EMI_to_Income_Ratio'] = X['EMI_Amount'] / (X['Monthly_Income'] + 1)
    X['Savings_Rate'] = (X['Monthly_Income'] - X['Monthly_Expenses']) / (X['Monthly_Income'] + 1)
    X['UPI_per_Income'] = X['UPI_Transactions'] / (X['Monthly_Income'] / 1000 + 1)
    X['Total_Assets'] = X['Own_House'] + X['Own_Car']
    X['Risk_Flags'] = X['Gambling_History'] + X['High_Risk_Loans']
    X['Document_Score'] = X['Aadhaar_Valid'] + X['PAN_Valid']
    
    # Normalize numeric features
    numeric_columns = X.select_dtypes(include=[np.number]).columns
    scaler = StandardScaler()
    X[numeric_columns] = scaler.fit_transform(X[numeric_columns])
    
    print(f"✅ Preprocessing complete!")
    print(f"📊 Final feature count: {X.shape[1]}")
    print(f"📈 Feature columns: {list(X.columns)}")
    
    return X, y, label_encoders, scaler

def train_model(X, y):
    """
    Train RandomForest model
    """
    print("🤖 Training RandomForest model...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    print(f"📊 Training set: {X_train.shape[0]:,} samples")
    print(f"📊 Test set: {X_test.shape[0]:,} samples")
    
    # Initialize model
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
        verbose=1
    )
    
    # Train with progress bar
    print("🔄 Training in progress...")
    model.fit(X_train, y_train)
    
    # Evaluate model
    train_pred = model.predict(X_train)
    test_pred = model.predict(X_test)
    
    # Apply final clamping to predictions
    train_pred = np.clip(train_pred, 0.5, 9.8)
    test_pred = np.clip(test_pred, 0.5, 9.8)
    
    # Calculate metrics
    train_mse = mean_squared_error(y_train, train_pred)
    test_mse = mean_squared_error(y_test, test_pred)
    train_r2 = r2_score(y_train, train_pred)
    test_r2 = r2_score(y_test, test_pred)
    train_mae = mean_absolute_error(y_train, train_pred)
    test_mae = mean_absolute_error(y_test, test_pred)
    
    print("✅ Training completed!")
    print("\n📊 Model Performance:")
    print(f"Train R²: {train_r2:.4f} | Test R²: {test_r2:.4f}")
    print(f"Train MSE: {train_mse:.4f} | Test MSE: {test_mse:.4f}")
    print(f"Train MAE: {train_mae:.4f} | Test MAE: {test_mae:.4f}")
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\n🔝 Top 10 Important Features:")
    for i, row in feature_importance.head(10).iterrows():
        print(f"{row['feature']}: {row['importance']:.4f}")
    
    return model, test_r2, feature_importance

def save_model(model, label_encoders, scaler, feature_importance, test_r2):
    """
    Save model and preprocessing objects
    """
    print("\n💾 Saving model...")
    
    # Create model package
    model_package = {
        'model': model,
        'label_encoders': label_encoders,
        'scaler': scaler,
        'feature_importance': feature_importance,
        'test_r2': test_r2,
        'version': 'v2.0',
        'feature_columns': list(model.feature_names_in_),
        'score_range': {'min': 0.5, 'max': 9.8}
    }
    
    # Save with compression
    os.makedirs('models', exist_ok=True)
    model_path = os.path.join('models', 'model_v2.pkl')
    joblib.dump(model_package, model_path, compress=3)
    
    # Check file size
    file_size_mb = os.path.getsize(model_path) / (1024 * 1024)
    print(f"✅ Model saved as: {model_path}")
    print(f"📁 Model size: {file_size_mb:.2f} MB")
    
    if file_size_mb > 100:
        print("⚠️ Warning: Model size exceeds 100MB. Consider reducing n_estimators.")
    
    return model_path

def main():
    """Main training pipeline"""
    print("🎯 AltScore V2 - Model Training Pipeline")
    print("=" * 50)
    
    try:
        # Load dataset
        df = load_dataset()
        
        # Create target variable
        df = create_target_variable(df)
        
        # Preprocess features
        X, y, label_encoders, scaler = preprocess_features(df)
        
        # Train model
        model, test_r2, feature_importance = train_model(X, y)
        
        # Save model
        model_path = save_model(model, label_encoders, scaler, feature_importance, test_r2)
        
        print("\n🎉 Model training completed successfully!")
        print(f"📊 Final Test R²: {test_r2:.4f}")
        print("Next step: Integrate with Manual Mode in the frontend")
        
    except Exception as e:
        print(f"❌ Error during training: {str(e)}")
        raise

if __name__ == "__main__":
    main()

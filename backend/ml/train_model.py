"""
Train a RandomForest model on the synthetic fraud dataset.
Saves model, encoders, feature names, and feature importances.
"""

import os
import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
from typing import Dict, List, Any


def train_model() -> Dict[str, Any]:
    """Train the fraud detection model and save all artifacts."""
    print("=" * 60)
    print("Training Fraud Detection Model")
    print("=" * 60)

    # Determine paths relative to this file
    base_dir = os.path.dirname(__file__)
    data_path = os.path.join(base_dir, 'data', 'fraud_dataset.csv')
    model_dir = os.path.join(base_dir, 'model')

    # Generate dataset if it doesn't exist
    if not os.path.exists(data_path):
        print("Dataset not found. Generating...")
        from ml.generate_dataset import main as generate_main
        generate_main()

    # Load dataset
    print(f"\nLoading dataset from: {data_path}")
    df = pd.read_csv(data_path)
    print(f"  Shape: {df.shape}")
    print(f"  Fraud rate: {df['is_fraud'].mean() * 100:.1f}%")

    # Define feature columns (exclude target)
    categorical_features = [
        'merchant_category', 'country', 'city', 'device_type',
        'browser', 'os', 'payment_method', 'ip_address'
    ]
    numerical_features = [
        'amount', 'time_of_day', 'is_new_device',
        'previous_fraud_history', 'num_transactions_today'
    ]
    all_features = numerical_features + categorical_features
    target = 'is_fraud'

    # Encode categorical features
    print("\nEncoding categorical features...")
    encoders: Dict[str, LabelEncoder] = {}
    df_encoded = df.copy()

    for col in categorical_features:
        le = LabelEncoder()
        df_encoded[col] = le.fit_transform(df_encoded[col].astype(str))
        encoders[col] = le
        print(f"  {col}: {len(le.classes_)} unique values")

    # Prepare feature matrix and target
    X = df_encoded[all_features].values
    y = df_encoded[target].values
    feature_names: List[str] = all_features

    # Split dataset
    print("\nSplitting dataset (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"  Train size: {len(X_train)}")
    print(f"  Test size: {len(X_test)}")

    # Train model
    print("\nTraining RandomForestClassifier (n_estimators=100)...")
    model = RandomForestClassifier(
        n_estimators=100,
        random_state=42,
        n_jobs=-1,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred, target_names=['Safe', 'Fraud'])

    print(f"\nModel Accuracy: {accuracy * 100:.2f}%")
    print("\nClassification Report:")
    print(report)

    # Feature importances
    importances = model.feature_importances_
    feature_importances: Dict[str, float] = {
        name: round(float(imp), 4)
        for name, imp in sorted(
            zip(feature_names, importances),
            key=lambda x: x[1],
            reverse=True
        )
    }
    print("\nFeature Importances (top 10):")
    for i, (name, imp) in enumerate(feature_importances.items()):
        if i >= 10:
            break
        print(f"  {name}: {imp:.4f}")

    # Save model artifacts
    os.makedirs(model_dir, exist_ok=True)

    model_path = os.path.join(model_dir, 'fraud_model.joblib')
    encoders_path = os.path.join(model_dir, 'encoders.joblib')
    features_path = os.path.join(model_dir, 'feature_names.joblib')
    importances_path = os.path.join(model_dir, 'feature_importances.joblib')

    joblib.dump(model, model_path)
    joblib.dump(encoders, encoders_path)
    joblib.dump(feature_names, features_path)
    joblib.dump(feature_importances, importances_path)

    print(f"\nModel saved to: {model_path}")
    print(f"Encoders saved to: {encoders_path}")
    print(f"Feature names saved to: {features_path}")
    print(f"Feature importances saved to: {importances_path}")
    print("=" * 60)
    print("Training complete!")
    print("=" * 60)

    return {
        'accuracy': accuracy,
        'feature_importances': feature_importances,
    }


if __name__ == '__main__':
    train_model()

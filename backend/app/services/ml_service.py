"""
ML Service — loads the trained model and provides prediction functionality.
Singleton pattern: model is loaded once at module level.
"""

import os
import numpy as np
import joblib
from typing import Dict, Any, Optional
from app.schemas.transaction import TransactionInput


class MLService:
    """Service for fraud detection ML model inference."""

    def __init__(self) -> None:
        self.model = None
        self.encoders: Dict[str, Any] = {}
        self.feature_names: list = []
        self.feature_importances: Dict[str, float] = {}
        self._loaded: bool = False
        self._load_model()

    def _load_model(self) -> None:
        """Load model artifacts from disk."""
        base_dir = os.path.join(os.path.dirname(__file__), '..', '..', 'ml', 'model')
        base_dir = os.path.normpath(base_dir)

        model_path = os.path.join(base_dir, 'fraud_model.joblib')
        encoders_path = os.path.join(base_dir, 'encoders.joblib')
        features_path = os.path.join(base_dir, 'feature_names.joblib')
        importances_path = os.path.join(base_dir, 'feature_importances.joblib')

        try:
            if not os.path.exists(model_path):
                print(f"[MLService] Model not found at {model_path}. Run training first.")
                return

            self.model = joblib.load(model_path)
            self.encoders = joblib.load(encoders_path)
            self.feature_names = joblib.load(features_path)
            self.feature_importances = joblib.load(importances_path)
            self._loaded = True
            print(f"[MLService] Model loaded successfully from {base_dir}")
        except Exception as e:
            print(f"[MLService] Error loading model: {e}")
            self._loaded = False

    def is_loaded(self) -> bool:
        """Check if the model is loaded and ready for inference."""
        return self._loaded

    def reload(self) -> None:
        """Reload the model from disk (e.g., after retraining)."""
        self._loaded = False
        self._load_model()

    def _encode_feature(self, feature_name: str, value: str) -> int:
        """Encode a categorical feature value, handling unseen labels gracefully."""
        if feature_name not in self.encoders:
            return 0

        encoder = self.encoders[feature_name]
        try:
            return int(encoder.transform([str(value)])[0])
        except ValueError:
            # Unseen label — return 0 (unknown)
            print(f"[MLService] Unseen label '{value}' for feature '{feature_name}', defaulting to 0")
            return 0

    def predict(self, transaction: TransactionInput) -> Dict[str, Any]:
        """
        Run fraud prediction on a transaction.

        Returns:
            dict with keys: ml_score, prediction, feature_contributions
        """
        if not self._loaded:
            # Fallback if model isn't loaded
            return {
                'ml_score': 0.0,
                'prediction': 'Safe',
                'feature_contributions': {},
            }

        try:
            # Build feature array in the correct order
            feature_values = []
            for feature_name in self.feature_names:
                raw_value = getattr(transaction, feature_name, None)

                if feature_name in self.encoders:
                    # Categorical feature — encode it
                    encoded = self._encode_feature(feature_name, str(raw_value))
                    feature_values.append(encoded)
                else:
                    # Numerical feature — convert booleans to int
                    if isinstance(raw_value, bool):
                        feature_values.append(int(raw_value))
                    elif raw_value is not None:
                        feature_values.append(float(raw_value))
                    else:
                        feature_values.append(0)

            # Create feature array
            X = np.array([feature_values])

            # Get prediction probabilities
            probabilities = self.model.predict_proba(X)[0]
            fraud_probability = float(probabilities[1]) if len(probabilities) > 1 else 0.0
            prediction = 'Fraud' if fraud_probability >= 0.5 else 'Safe'

            # Calculate feature contributions using feature importances
            feature_contributions: Dict[str, float] = {}
            for i, feature_name in enumerate(self.feature_names):
                if feature_name in self.feature_importances:
                    importance = self.feature_importances[feature_name]
                    feature_contributions[feature_name] = round(importance * fraud_probability * 100, 2)

            return {
                'ml_score': round(fraud_probability * 100, 2),
                'prediction': prediction,
                'feature_contributions': feature_contributions,
            }
        except Exception as e:
            print(f"[MLService] Prediction error: {e}")
            return {
                'ml_score': 0.0,
                'prediction': 'Safe',
                'feature_contributions': {},
            }

    def get_feature_importances(self) -> Dict[str, float]:
        """Return the feature importances from the trained model."""
        return self.feature_importances


# Singleton instance — loaded once when the module is imported
ml_service = MLService()

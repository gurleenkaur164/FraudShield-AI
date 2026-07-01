"""
Explainer — produces human-readable explanations from ML and rule engine outputs.
Combines feature contributions and rule reasons into a unified explanation.
"""

import os
from typing import Dict, List, Any
import joblib


# Human-readable descriptions for feature names
FEATURE_DESCRIPTIONS: Dict[str, str] = {
    'amount': 'Transaction amount',
    'merchant_category': 'Merchant category',
    'country': 'Transaction country',
    'city': 'Transaction city',
    'time_of_day': 'Time of transaction',
    'device_type': 'Device type used',
    'browser': 'Browser used',
    'os': 'Operating system',
    'payment_method': 'Payment method',
    'ip_address': 'IP address',
    'is_new_device': 'New device indicator',
    'previous_fraud_history': 'Previous fraud history',
    'num_transactions_today': 'Number of transactions today',
}


def _load_feature_importances() -> Dict[str, float]:
    """Load feature importances from the saved model artifacts."""
    try:
        base_dir = os.path.join(os.path.dirname(__file__), '..', '..', 'ml', 'model')
        base_dir = os.path.normpath(base_dir)
        importances_path = os.path.join(base_dir, 'feature_importances.joblib')

        if os.path.exists(importances_path):
            return joblib.load(importances_path)
    except Exception as e:
        print(f"[Explainer] Error loading feature importances: {e}")

    return {}


def explain(
    ml_contributions: Dict[str, float],
    rule_reasons: List[str],
    ml_score: float,
    rule_score: float,
) -> List[str]:
    """
    Produce a combined list of human-readable explanations.

    Args:
        ml_contributions: Feature name -> contribution score from ML model.
        rule_reasons: List of triggered rule descriptions.
        ml_score: Overall ML risk score.
        rule_score: Overall rule engine score.

    Returns:
        Sorted list of human-readable explanation strings.
    """
    explanations: List[str] = []

    # Add rule-based reasons (these are already human-readable)
    for reason in rule_reasons:
        explanations.append(reason)

    # Add ML-based feature contributions (top contributors only)
    feature_importances = _load_feature_importances()

    if ml_contributions:
        # Sort by contribution value (descending)
        sorted_contributions = sorted(
            ml_contributions.items(),
            key=lambda x: abs(x[1]),
            reverse=True
        )

        # Take top 5 ML contributors that aren't already covered by rules
        ml_reasons_added = 0
        for feature_name, contribution in sorted_contributions:
            if ml_reasons_added >= 5:
                break
            if contribution <= 0.5:
                continue

            readable_name = FEATURE_DESCRIPTIONS.get(feature_name, feature_name)
            importance = feature_importances.get(feature_name, 0)

            if importance > 0.05:
                explanation = f"ML: {readable_name} contributed {contribution:.1f}% to risk score"
                # Avoid duplicating rule reasons
                if not _is_similar_to_existing(explanation, explanations):
                    explanations.append(explanation)
                    ml_reasons_added += 1

    # If no explanations, provide a default
    if not explanations:
        if ml_score > 50 or rule_score > 50:
            explanations.append('Multiple risk factors detected by the model')
        else:
            explanations.append('No significant risk factors detected')

    return explanations


def _is_similar_to_existing(new_reason: str, existing_reasons: List[str]) -> bool:
    """Check if a new reason is semantically similar to existing ones."""
    new_lower = new_reason.lower()
    for existing in existing_reasons:
        existing_lower = existing.lower()
        # Simple keyword overlap check
        if any(
            keyword in new_lower and keyword in existing_lower
            for keyword in ['amount', 'device', 'country', 'fraud history', 'transaction']
        ):
            return True
    return False

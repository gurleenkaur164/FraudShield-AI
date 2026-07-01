"""
Prediction routes — evaluate transactions and retrain the model.
"""

import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.transaction import TransactionInput, PredictionResponse, TrainResponse
from app.models.transaction import Transaction
from app.services.ml_service import ml_service
from app.services import rule_engine
from app.services.explainer import explain

router = APIRouter()


@router.post('/predict', response_model=PredictionResponse)
def predict_fraud(
    transaction: TransactionInput,
    db: Session = Depends(get_db),
) -> PredictionResponse:
    """
    Evaluate a transaction for fraud using ML model + rule engine.
    Combines scores: 60% ML + 40% rules, capped at 100.
    Saves the result to the database.
    """
    try:
        # Run ML prediction
        ml_result = ml_service.predict(transaction)
        ml_score: float = ml_result['ml_score']
        ml_contributions: dict = ml_result.get('feature_contributions', {})

        # Run rule engine
        rule_result = rule_engine.evaluate(transaction)
        rule_score: float = rule_result['rule_score']
        rule_reasons: list = rule_result['reasons']

        # Combine scores: 60% ML + 40% rules, capped at 100
        combined_score: float = min(
            round(0.6 * ml_score + 0.4 * rule_score, 2),
            100.0
        )

        # Determine final prediction
        prediction: str = 'Fraud' if combined_score >= 50 else 'Safe'

        # Calculate confidence
        if prediction == 'Fraud':
            confidence = min(combined_score, 100.0)
        else:
            confidence = min(100.0 - combined_score, 100.0)

        # Get explanations
        reasons = explain(ml_contributions, rule_reasons, ml_score, rule_score)

        # Save to database
        db_transaction = Transaction(
            amount=transaction.amount,
            merchant_category=transaction.merchant_category,
            country=transaction.country,
            city=transaction.city,
            time_of_day=transaction.time_of_day,
            device_type=transaction.device_type,
            browser=transaction.browser,
            os=transaction.os,
            payment_method=transaction.payment_method,
            ip_address=transaction.ip_address,
            is_new_device=transaction.is_new_device,
            previous_fraud_history=transaction.previous_fraud_history,
            num_transactions_today=transaction.num_transactions_today,
            prediction=prediction,
            risk_score=combined_score,
            confidence=round(confidence, 2),
            reasons=json.dumps(reasons),
        )
        db.add(db_transaction)
        db.commit()
        db.refresh(db_transaction)

        return PredictionResponse(
            risk_score=combined_score,
            prediction=prediction,
            confidence=round(confidence, 2),
            reasons=reasons,
            ml_score=ml_score,
            rule_score=rule_score,
        )

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@router.post('/train', response_model=TrainResponse)
def train_model() -> TrainResponse:
    """
    Retrain the fraud detection model and reload it.
    """
    try:
        from ml.train_model import train_model as run_training
        result = run_training()

        # Reload the ML service with the new model
        ml_service.reload()

        return TrainResponse(
            message='Model trained and reloaded successfully',
            accuracy=round(result['accuracy'], 4),
            feature_importances=result['feature_importances'],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training error: {str(e)}")

"""Pydantic schemas for request/response validation."""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class TransactionInput(BaseModel):
    """Input schema for a transaction to be evaluated."""
    amount: float = Field(..., gt=0, description="Transaction amount")
    merchant_category: str = Field(..., description="Merchant category")
    country: str = Field(..., description="Country code")
    city: str = Field(..., description="City name")
    time_of_day: int = Field(..., ge=0, le=23, description="Hour of the day (0-23)")
    device_type: str = Field(..., description="Device type")
    browser: str = Field(..., description="Browser name")
    os: str = Field(..., description="Operating system")
    payment_method: str = Field(..., description="Payment method")
    ip_address: str = Field(..., description="IP address")
    is_new_device: bool = Field(..., description="Whether this is a new device")
    previous_fraud_history: bool = Field(..., description="Whether account has previous fraud history")
    num_transactions_today: int = Field(..., ge=1, description="Number of transactions today")


class PredictionResponse(BaseModel):
    """Response schema for a fraud prediction."""
    risk_score: float = Field(..., description="Combined risk score (0-100)")
    prediction: str = Field(..., description="Fraud or Safe")
    confidence: float = Field(..., description="Model confidence percentage")
    reasons: List[str] = Field(..., description="List of risk reasons")
    ml_score: float = Field(..., description="ML model risk score")
    rule_score: float = Field(..., description="Rule engine risk score")


class TransactionHistoryItem(BaseModel):
    """Schema for a single transaction history record."""
    id: int
    amount: float
    merchant_category: str
    country: str
    city: str
    time_of_day: int
    device_type: str
    browser: str
    os: str
    payment_method: str
    ip_address: str
    is_new_device: bool
    previous_fraud_history: bool
    num_transactions_today: int
    prediction: str
    risk_score: float
    confidence: float
    reasons: List[str]
    created_at: datetime

    class Config:
        from_attributes = True


class AnalyticsResponse(BaseModel):
    """Response schema for analytics data."""
    total_transactions: int
    fraudulent_transactions: int
    safe_transactions: int
    fraud_percentage: float
    average_risk_score: float
    average_amount: float
    most_common_fraud_reason: Optional[str] = None
    highest_risk_country: Optional[str] = None
    top_merchants: List[Dict[str, Any]]
    fraud_reasons_frequency: List[Dict[str, Any]]
    transactions_over_time: List[Dict[str, Any]]
    risk_distribution: List[Dict[str, Any]]


class TrainResponse(BaseModel):
    """Response schema for model training."""
    message: str
    accuracy: float
    feature_importances: Dict[str, float]

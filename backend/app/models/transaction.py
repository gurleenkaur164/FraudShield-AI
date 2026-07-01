"""SQLAlchemy ORM model for transactions."""

from sqlalchemy import Column, Integer, Float, String, Boolean, Text, DateTime
from datetime import datetime, timezone
from app.database.connection import Base


class Transaction(Base):
    """Represents a transaction record with fraud prediction results."""

    __tablename__ = 'transactions'

    id: int = Column(Integer, primary_key=True, autoincrement=True, index=True)
    amount: float = Column(Float, nullable=False)
    merchant_category: str = Column(String(50), nullable=False)
    country: str = Column(String(10), nullable=False)
    city: str = Column(String(100), nullable=False)
    time_of_day: int = Column(Integer, nullable=False)
    device_type: str = Column(String(20), nullable=False)
    browser: str = Column(String(20), nullable=False)
    os: str = Column(String(20), nullable=False)
    payment_method: str = Column(String(30), nullable=False)
    ip_address: str = Column(String(45), nullable=False)
    is_new_device: bool = Column(Boolean, nullable=False, default=False)
    previous_fraud_history: bool = Column(Boolean, nullable=False, default=False)
    num_transactions_today: int = Column(Integer, nullable=False, default=1)

    # Prediction results
    prediction: str = Column(String(10), nullable=True)
    risk_score: float = Column(Float, nullable=True)
    confidence: float = Column(Float, nullable=True)
    reasons: str = Column(Text, nullable=True)  # JSON string

    created_at: datetime = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self) -> str:
        return (
            f"<Transaction(id={self.id}, amount={self.amount}, "
            f"prediction={self.prediction}, risk_score={self.risk_score})>"
        )

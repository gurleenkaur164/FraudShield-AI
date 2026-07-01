"""
History routes — query and manage transaction history.
"""

import json
from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.transaction import TransactionHistoryItem
from app.models.transaction import Transaction

router = APIRouter()


@router.get('/history', response_model=List[TransactionHistoryItem])
def get_history(
    prediction: Optional[str] = Query(None, description="Filter by prediction: Fraud or Safe"),
    country: Optional[str] = Query(None, description="Filter by country code"),
    start_date: Optional[str] = Query(None, description="Start date filter (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date filter (YYYY-MM-DD)"),
    limit: int = Query(100, ge=1, le=1000, description="Max number of results"),
    offset: int = Query(0, ge=0, description="Number of results to skip"),
    db: Session = Depends(get_db),
) -> List[TransactionHistoryItem]:
    """
    Query transaction history with optional filters.
    """
    try:
        query = db.query(Transaction)

        # Apply filters
        if prediction:
            query = query.filter(Transaction.prediction == prediction)

        if country:
            query = query.filter(Transaction.country == country)

        if start_date:
            try:
                start_dt = datetime.strptime(start_date, '%Y-%m-%d')
                query = query.filter(Transaction.created_at >= start_dt)
            except ValueError:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid start_date format. Use YYYY-MM-DD."
                )

        if end_date:
            try:
                end_dt = datetime.strptime(end_date, '%Y-%m-%d')
                # Include the entire end date
                end_dt = end_dt.replace(hour=23, minute=59, second=59)
                query = query.filter(Transaction.created_at <= end_dt)
            except ValueError:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid end_date format. Use YYYY-MM-DD."
                )

        # Order by most recent first, then apply pagination
        transactions = (
            query
            .order_by(Transaction.created_at.desc())
            .offset(offset)
            .limit(limit)
            .all()
        )

        # Convert to response model
        result = []
        for t in transactions:
            # Parse reasons JSON string to list
            try:
                reasons = json.loads(t.reasons) if t.reasons else []
            except (json.JSONDecodeError, TypeError):
                reasons = []

            result.append(TransactionHistoryItem(
                id=t.id,
                amount=t.amount,
                merchant_category=t.merchant_category,
                country=t.country,
                city=t.city,
                time_of_day=t.time_of_day,
                device_type=t.device_type,
                browser=t.browser,
                os=t.os,
                payment_method=t.payment_method,
                ip_address=t.ip_address,
                is_new_device=t.is_new_device,
                previous_fraud_history=t.previous_fraud_history,
                num_transactions_today=t.num_transactions_today,
                prediction=t.prediction or 'Unknown',
                risk_score=t.risk_score or 0.0,
                confidence=t.confidence or 0.0,
                reasons=reasons,
                created_at=t.created_at,
            ))

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching history: {str(e)}")


@router.delete('/history')
def delete_history(db: Session = Depends(get_db)) -> dict:
    """
    Delete all transaction history records.
    """
    try:
        count = db.query(Transaction).delete()
        db.commit()
        return {'message': f'History cleared. {count} records deleted.'}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error clearing history: {str(e)}")

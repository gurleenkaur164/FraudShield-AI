"""
Analytics routes — serve aggregate statistics.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.transaction import AnalyticsResponse
from app.services.analytics_service import get_analytics

router = APIRouter()


@router.get('/analytics', response_model=AnalyticsResponse)
def analytics(db: Session = Depends(get_db)) -> AnalyticsResponse:
    """
    Get aggregate analytics for all stored transactions.
    """
    try:
        return get_analytics(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics error: {str(e)}")

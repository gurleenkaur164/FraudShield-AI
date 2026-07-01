"""
Analytics Service — computes aggregate statistics from transaction history.
"""

import json
from collections import Counter, defaultdict
from typing import List, Dict, Any, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.schemas.transaction import AnalyticsResponse


def get_analytics(db: Session) -> AnalyticsResponse:
    """
    Compute analytics from all stored transactions.

    Args:
        db: SQLAlchemy database session.

    Returns:
        AnalyticsResponse with aggregated statistics.
    """
    transactions: List[Transaction] = db.query(Transaction).all()

    total = len(transactions)

    if total == 0:
        return AnalyticsResponse(
            total_transactions=0,
            fraudulent_transactions=0,
            safe_transactions=0,
            fraud_percentage=0.0,
            average_risk_score=0.0,
            average_amount=0.0,
            most_common_fraud_reason=None,
            highest_risk_country=None,
            top_merchants=[],
            fraud_reasons_frequency=[],
            transactions_over_time=[],
            risk_distribution=[],
        )

    # Basic counts
    fraud_count = sum(1 for t in transactions if t.prediction == 'Fraud')
    safe_count = total - fraud_count
    fraud_percentage = round((fraud_count / total) * 100, 2) if total > 0 else 0.0
    avg_risk_score = round(sum(t.risk_score or 0 for t in transactions) / total, 2)
    avg_amount = round(sum(t.amount for t in transactions) / total, 2)

    # Most common fraud reason
    most_common_fraud_reason = _get_most_common_fraud_reason(transactions)

    # Highest risk country
    highest_risk_country = _get_highest_risk_country(transactions)

    # Top merchants
    top_merchants = _get_top_merchants(transactions)

    # Fraud reasons frequency
    fraud_reasons_frequency = _get_fraud_reasons_frequency(transactions)

    # Transactions over time
    transactions_over_time = _get_transactions_over_time(transactions)

    # Risk distribution
    risk_distribution = _get_risk_distribution(transactions)

    return AnalyticsResponse(
        total_transactions=total,
        fraudulent_transactions=fraud_count,
        safe_transactions=safe_count,
        fraud_percentage=fraud_percentage,
        average_risk_score=avg_risk_score,
        average_amount=avg_amount,
        most_common_fraud_reason=most_common_fraud_reason,
        highest_risk_country=highest_risk_country,
        top_merchants=top_merchants,
        fraud_reasons_frequency=fraud_reasons_frequency,
        transactions_over_time=transactions_over_time,
        risk_distribution=risk_distribution,
    )


def _parse_reasons(reasons_str: Optional[str]) -> List[str]:
    """Parse the JSON reasons string from a transaction record."""
    if not reasons_str:
        return []
    try:
        parsed = json.loads(reasons_str)
        if isinstance(parsed, list):
            return parsed
        return []
    except (json.JSONDecodeError, TypeError):
        return []


def _get_most_common_fraud_reason(transactions: List[Transaction]) -> Optional[str]:
    """Find the most common fraud reason among fraud transactions."""
    reason_counter: Counter = Counter()

    for t in transactions:
        if t.prediction == 'Fraud':
            reasons = _parse_reasons(t.reasons)
            for reason in reasons:
                reason_counter[reason] += 1

    if reason_counter:
        return reason_counter.most_common(1)[0][0]
    return None


def _get_highest_risk_country(transactions: List[Transaction]) -> Optional[str]:
    """Find the country with the highest average risk score among fraud transactions."""
    country_scores: Dict[str, List[float]] = defaultdict(list)

    for t in transactions:
        if t.prediction == 'Fraud' and t.risk_score is not None:
            country_scores[t.country].append(t.risk_score)

    if not country_scores:
        return None

    highest = max(
        country_scores.items(),
        key=lambda x: sum(x[1]) / len(x[1])
    )
    return highest[0]


def _get_top_merchants(transactions: List[Transaction]) -> List[Dict[str, Any]]:
    """Group transactions by merchant category and count."""
    merchant_counter: Counter = Counter()
    for t in transactions:
        merchant_counter[t.merchant_category] += 1

    return [
        {'merchant': merchant, 'count': count}
        for merchant, count in merchant_counter.most_common(10)
    ]


def _get_fraud_reasons_frequency(transactions: List[Transaction]) -> List[Dict[str, Any]]:
    """Count frequency of each fraud reason across all transactions."""
    reason_counter: Counter = Counter()

    for t in transactions:
        reasons = _parse_reasons(t.reasons)
        for reason in reasons:
            reason_counter[reason] += 1

    return [
        {'reason': reason, 'count': count}
        for reason, count in reason_counter.most_common(15)
    ]


def _get_transactions_over_time(transactions: List[Transaction]) -> List[Dict[str, Any]]:
    """Group transactions by date, counting fraud vs safe."""
    daily_stats: Dict[str, Dict[str, int]] = defaultdict(lambda: {'fraud': 0, 'safe': 0})

    for t in transactions:
        if t.created_at:
            date_str = t.created_at.strftime('%Y-%m-%d')
            if t.prediction == 'Fraud':
                daily_stats[date_str]['fraud'] += 1
            else:
                daily_stats[date_str]['safe'] += 1

    return [
        {
            'date': date,
            'fraud': stats['fraud'],
            'safe': stats['safe'],
            'total': stats['fraud'] + stats['safe'],
        }
        for date, stats in sorted(daily_stats.items())
    ]


def _get_risk_distribution(transactions: List[Transaction]) -> List[Dict[str, Any]]:
    """Bucket risk scores into ranges [0-20, 20-40, 40-60, 60-80, 80-100]."""
    buckets = {
        '0-20': 0,
        '20-40': 0,
        '40-60': 0,
        '60-80': 0,
        '80-100': 0,
    }

    for t in transactions:
        score = t.risk_score or 0
        if score < 20:
            buckets['0-20'] += 1
        elif score < 40:
            buckets['20-40'] += 1
        elif score < 60:
            buckets['40-60'] += 1
        elif score < 80:
            buckets['60-80'] += 1
        else:
            buckets['80-100'] += 1

    return [
        {'range': range_name, 'count': count}
        for range_name, count in buckets.items()
    ]

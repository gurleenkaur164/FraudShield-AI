"""
Rule Engine — evaluates transactions against a set of fraud detection rules.
Returns a risk score and list of reasons.
"""

from typing import Dict, List, Any
from app.schemas.transaction import TransactionInput


def evaluate(transaction: TransactionInput) -> Dict[str, Any]:
    """
    Evaluate a transaction against fraud detection rules.

    Returns:
        dict with keys:
            - rule_score (int): Total risk score from rules (0-100+)
            - reasons (list[str]): List of triggered rule descriptions
    """
    score: int = 0
    reasons: List[str] = []

    # Rule 1: Very high transaction amount (>50,000)
    if transaction.amount > 50000:
        score += 30
        reasons.append(f'Transaction amount is unusually high (>${transaction.amount:,.2f})')
    # Rule 2: High transaction amount (>20,000)
    elif transaction.amount > 20000:
        score += 15
        reasons.append('High transaction amount')

    # Rule 3: New device detected
    if transaction.is_new_device:
        score += 20
        reasons.append('New device detected for this transaction')

    # Rule 4: Too many transactions today (>10)
    if transaction.num_transactions_today > 10:
        score += 15
        reasons.append(f'Too many transactions today ({transaction.num_transactions_today})')
    # Rule 5: Above average transactions (>5)
    elif transaction.num_transactions_today > 5:
        score += 8
        reasons.append('Above average number of transactions today')

    # Rule 6: Previous fraud history
    if transaction.previous_fraud_history:
        score += 25
        reasons.append('Previous fraud history on this account')

    # Rule 7: Transaction at unusual hour (0-5)
    if transaction.time_of_day in [0, 1, 2, 3, 4, 5]:
        score += 10
        reasons.append(f'Transaction at unusual hour ({transaction.time_of_day}:00)')

    # Rule 8: Crypto payment method
    if transaction.payment_method == 'crypto':
        score += 10
        reasons.append('Suspicious payment method: cryptocurrency')

    # Rule 9: High-risk country
    high_risk_countries = ['NG', 'RU']
    if transaction.country in high_risk_countries:
        score += 10
        reasons.append(f'Transaction from high-risk country ({transaction.country})')

    return {
        'rule_score': min(score, 100),
        'reasons': reasons,
    }

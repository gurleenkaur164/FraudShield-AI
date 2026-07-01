"""
Generate a synthetic fraud detection dataset with ~10,000 rows.
Embeds realistic fraud patterns for ML model training.
"""

import pandas as pd
import numpy as np
import os
import random


def generate_dataset(num_rows: int = 10000, fraud_rate: float = 0.15, seed: int = 42) -> pd.DataFrame:
    """Generate a synthetic fraud dataset with embedded fraud patterns."""
    np.random.seed(seed)
    random.seed(seed)

    merchant_categories = [
        'electronics', 'grocery', 'travel', 'entertainment', 'food',
        'fashion', 'health', 'gaming', 'jewelry', 'crypto'
    ]
    countries = ['US', 'UK', 'IN', 'NG', 'BR', 'RU', 'CN', 'DE', 'JP', 'FR']
    cities_by_country = {
        'US': ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'],
        'UK': ['London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow'],
        'IN': ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad'],
        'NG': ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt'],
        'BR': ['Sao Paulo', 'Rio de Janeiro', 'Brasilia', 'Salvador', 'Fortaleza'],
        'RU': ['Moscow', 'Saint Petersburg', 'Novosibirsk', 'Yekaterinburg', 'Kazan'],
        'CN': ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Chengdu'],
        'DE': ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'],
        'JP': ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Sapporo'],
        'FR': ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice'],
    }
    device_types = ['mobile', 'desktop', 'tablet']
    browsers = ['chrome', 'firefox', 'safari', 'edge', 'opera']
    os_options = ['windows', 'macos', 'linux', 'android', 'ios']
    payment_methods = ['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet', 'crypto']

    data = []
    num_fraud = int(num_rows * fraud_rate)
    num_safe = num_rows - num_fraud

    # Generate safe transactions
    for _ in range(num_safe):
        country = random.choice(countries)
        city = random.choice(cities_by_country[country])
        row = {
            'amount': round(np.random.uniform(10, 5000), 2),
            'merchant_category': random.choice(merchant_categories),
            'country': country,
            'city': city,
            'time_of_day': random.randint(6, 23),  # Normal hours
            'device_type': random.choice(device_types),
            'browser': random.choice(browsers),
            'os': random.choice(os_options),
            'payment_method': random.choice(['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet']),
            'ip_address': _generate_random_ip(),
            'is_new_device': np.random.choice([0, 1], p=[0.85, 0.15]),
            'previous_fraud_history': np.random.choice([0, 1], p=[0.95, 0.05]),
            'num_transactions_today': random.randint(1, 5),
            'is_fraud': 0,
        }
        data.append(row)

    # Generate fraud transactions with embedded patterns
    for i in range(num_fraud):
        country = random.choice(countries)
        city = random.choice(cities_by_country[country])
        pattern = random.choice(['high_amount_new_device', 'fraud_history_crypto', 'many_transactions', 'high_risk_country'])

        row = {
            'amount': round(np.random.uniform(10, 5000), 2),
            'merchant_category': random.choice(merchant_categories),
            'country': country,
            'city': city,
            'time_of_day': random.randint(6, 23),
            'device_type': random.choice(device_types),
            'browser': random.choice(browsers),
            'os': random.choice(os_options),
            'payment_method': random.choice(payment_methods),
            'ip_address': _generate_random_ip(),
            'is_new_device': 0,
            'previous_fraud_history': 0,
            'num_transactions_today': random.randint(1, 5),
            'is_fraud': 1,
        }

        if pattern == 'high_amount_new_device':
            # High amount + new device + unusual hour (0-5) → likely fraud
            row['amount'] = round(np.random.uniform(5000, 100000), 2)
            row['is_new_device'] = 1
            row['time_of_day'] = random.randint(0, 5)
        elif pattern == 'fraud_history_crypto':
            # Previous fraud history + crypto payment → likely fraud
            row['previous_fraud_history'] = 1
            row['payment_method'] = 'crypto'
            row['amount'] = round(np.random.uniform(2000, 80000), 2)
        elif pattern == 'many_transactions':
            # Many transactions today (>10) + new device → likely fraud
            row['num_transactions_today'] = random.randint(11, 30)
            row['is_new_device'] = 1
            row['amount'] = round(np.random.uniform(1000, 50000), 2)
        elif pattern == 'high_risk_country':
            # High-risk countries (NG, RU) + high amount → higher fraud chance
            row['country'] = random.choice(['NG', 'RU'])
            row['city'] = random.choice(cities_by_country[row['country']])
            row['amount'] = round(np.random.uniform(10000, 100000), 2)

        data.append(row)

    # Shuffle the dataset
    df = pd.DataFrame(data)
    df = df.sample(frac=1, random_state=seed).reset_index(drop=True)

    return df


def _generate_random_ip() -> str:
    """Generate a random IPv4 address."""
    return f"{random.randint(1, 255)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 255)}"


def main() -> None:
    """Generate and save the fraud dataset."""
    print("Generating synthetic fraud dataset...")

    df = generate_dataset()

    # Ensure output directory exists
    output_dir = os.path.join(os.path.dirname(__file__), 'data')
    os.makedirs(output_dir, exist_ok=True)

    output_path = os.path.join(output_dir, 'fraud_dataset.csv')
    df.to_csv(output_path, index=False)

    print(f"Dataset generated successfully!")
    print(f"  Total rows: {len(df)}")
    print(f"  Fraud transactions: {df['is_fraud'].sum()} ({df['is_fraud'].mean() * 100:.1f}%)")
    print(f"  Safe transactions: {len(df) - df['is_fraud'].sum()}")
    print(f"  Saved to: {output_path}")
    print(f"\nFeature columns: {list(df.columns)}")
    print(f"\nSample data:")
    print(df.head())


if __name__ == '__main__':
    main()

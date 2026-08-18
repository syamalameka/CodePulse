import os
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score


# Training data
data = {
    "commit_frequency": [2, 4, 5, 8, 10, 12, 15, 18, 20, 25,
                         30, 35, 40, 45, 50, 3, 6, 7, 9, 11],

    "open_issues": [80, 70, 65, 60, 55, 50, 45, 40, 35, 30,
                    25, 20, 18, 15, 10, 75, 68, 62, 58, 52],

    "issue_resolution_rate": [0.10, 0.15, 0.18, 0.20, 0.25,
                               0.30, 0.35, 0.40, 0.45, 0.50,
                               0.55, 0.60, 0.65, 0.70, 0.80,
                               0.12, 0.17, 0.22, 0.27, 0.32],

    "contributors": [1, 1, 2, 2, 2, 3, 3, 4, 4, 5,
                     5, 6, 6, 7, 8, 1, 2, 2, 3, 3],

    "days_since_last_commit": [90, 80, 70, 60, 55, 50, 45, 40, 35, 30,
                               25, 20, 15, 10, 5, 85, 75, 65, 55, 48],

    # 1 = High Risk, 0 = Healthy
    "risk": [1, 1, 1, 1, 1, 1, 1, 0, 0, 0,
             0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
}

df = pd.DataFrame(data)

# Input features
X = df[
    [
        "commit_frequency",
        "open_issues",
        "issue_resolution_rate",
        "contributors",
        "days_since_last_commit"
    ]
]

# Target
y = df["risk"]

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Create model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

# Train
model.fit(X_train, y_train)

# Test
prediction = model.predict(X_test)
accuracy = accuracy_score(y_test, prediction)

print("Model Training Completed!")
print("Accuracy:", round(accuracy * 100, 2), "%")

# Save model inside ml folder
model_path = os.path.join(
    os.path.dirname(__file__),
    "model.pkl"
)

joblib.dump(model, model_path)

print("Model saved successfully!")
print("Location:", model_path)
print("CodePulse training file is working!")
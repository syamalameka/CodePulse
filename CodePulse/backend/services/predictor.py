import os
import joblib
import pandas as pd


MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "..",
    "ml",
    "model.pkl"
)

model = joblib.load(MODEL_PATH)


def predict_risk(features):

    # Only features used during model training
    ml_features = {
        "commit_frequency":
            features["commit_frequency"],

        "open_issues":
            features["open_issues"],

        "issue_resolution_rate":
            features["issue_resolution_rate"],

        "contributors":
            features["contributors"],

        "days_since_last_commit":
            features["days_since_last_commit"]
    }

    data = pd.DataFrame([ml_features])

    prediction = model.predict(data)[0]

    probability = model.predict_proba(data)[0][1]

    if prediction == 1:
        risk = "HIGH RISK"
    else:
        risk = "LOW RISK"

    return {
        "risk": risk,
        "probability":
            float(round(probability * 100, 2))
    }
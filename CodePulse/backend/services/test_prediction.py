from github_service import get_repository_data
from feature_engineering import create_features
from predictor import predict_risk


# Get GitHub data
github_data = get_repository_data("facebook", "react")

print("GitHub Data:")
print(github_data)


# Convert GitHub data into ML features
features = create_features(github_data)

print("\nML Features:")
print(features)


# Predict project risk
result = predict_risk(features)

print("\nCodePulse Prediction:")
print(result)
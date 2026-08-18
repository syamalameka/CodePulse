from flask import Flask, request, jsonify, send_from_directory

from services.github_service import get_repository_data
from services.feature_engineering import create_features
from services.predictor import predict_risk

import os


app = Flask(
    __name__,
    static_folder="../frontend",
    static_url_path=""
)


@app.route("/")
def home():
    return send_from_directory(
        "../frontend",
        "index.html"
    )


@app.route("/analyze", methods=["POST"])
def analyze():

    data = request.get_json()

    if not data or "owner" not in data or "repo" not in data:
        return jsonify({
            "error": "Please provide owner and repo"
        }), 400

    owner = data["owner"]
    repo = data["repo"]

    try:

        # Get GitHub data
        github_data = get_repository_data(
            owner,
            repo
        )

        # Create ML features
        features = create_features(
            github_data
        )

        # Predict risk
        result = predict_risk(
            features
        )

        return jsonify({
            "repository": f"{owner}/{repo}",
            "github_data": github_data,
            "features": features,
            "prediction": result
        })

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
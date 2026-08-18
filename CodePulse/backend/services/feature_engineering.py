def create_features(github_data):

    commits = github_data.get("commits", 0)
    open_issues = github_data.get("open_issues", 0)
    closed_issues = github_data.get("closed_issues", 0)
    contributors = github_data.get("contributors", 0)
    days_since_last_commit = github_data.get(
        "days_since_last_commit", 0
    )

    total_issues = open_issues + closed_issues

    if total_issues > 0:
        issue_resolution_rate = (
            closed_issues / total_issues
        )
    else:
        issue_resolution_rate = 1.0

    commit_frequency = commits / 30

    # -------------------------
    # HEALTH SCORE
    # -------------------------

    score = 100

    if open_issues > 1000:
        score -= 25
    elif open_issues > 500:
        score -= 18
    elif open_issues > 100:
        score -= 10

    if issue_resolution_rate < 0.10:
        score -= 25
    elif issue_resolution_rate < 0.30:
        score -= 15
    elif issue_resolution_rate < 0.50:
        score -= 8

    if days_since_last_commit > 90:
        score -= 25
    elif days_since_last_commit > 30:
        score -= 15
    elif days_since_last_commit > 7:
        score -= 5

    if contributors >= 10:
        score += 10
    elif contributors >= 5:
        score += 5

    score = max(0, min(100, score))

    if score >= 70:
        risk_level = "LOW"
    elif score >= 40:
        risk_level = "MEDIUM"
    else:
        risk_level = "HIGH"

    # -------------------------
    # RETURN
    # -------------------------

    return {
        # ML features
        "commit_frequency": commit_frequency,
        "open_issues": open_issues,
        "issue_resolution_rate": issue_resolution_rate,
        "contributors": contributors,
        "days_since_last_commit": days_since_last_commit,

        # Additional analytics
        "health_score": score,
        "risk_level": risk_level
    }
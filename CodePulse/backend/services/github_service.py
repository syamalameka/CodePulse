import os
import requests
from datetime import datetime, timezone


TOKEN = os.getenv("GITHUB_TOKEN")

HEADERS = {
    "Accept": "application/vnd.github+json"
}

if TOKEN:
    HEADERS["Authorization"] = f"Bearer {TOKEN}"


def get_repository_data(owner, repo):

    url = f"https://api.github.com/repos/{owner}/{repo}"

    response = requests.get(url, headers=HEADERS)

    if response.status_code != 200:
        raise Exception(
            f"GitHub API error: {response.status_code}"
        )

    data = response.json()

    return {
        "name": data.get("name", repo),
        "full_name": data.get(
            "full_name",
            f"{owner}/{repo}"
        ),
        "description": data.get(
            "description",
            ""
        ),
        "language": data.get(
            "language",
            "Unknown"
        ),

        "stars": data.get(
            "stargazers_count",
            0
        ),
        "forks": data.get(
            "forks_count",
            0
        ),
        "watchers": data.get(
            "watchers_count",
            0
        ),

        "open_issues": data.get(
            "open_issues_count",
            0
        ),
        "closed_issues": get_closed_issue_count(
            owner,
            repo
        ),

        "commits": get_commit_count(
            owner,
            repo
        ),
        "contributors": get_contributor_count(
            owner,
            repo
        ),

        "days_since_last_commit":
            get_days_since_last_commit(
                owner,
                repo
            ),

        "created_at": data.get(
            "created_at",
            ""
        ),
        "updated_at": data.get(
            "updated_at",
            ""
        ),

        "size": data.get(
            "size",
            0
        )
    }


def get_commit_count(owner, repo):

    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/commits?per_page=30"
    )

    response = requests.get(
        url,
        headers=HEADERS
    )

    if response.status_code != 200:
        return 0

    return len(response.json())


def get_closed_issue_count(owner, repo):

    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/issues"
        "?state=closed&per_page=100"
    )

    response = requests.get(
        url,
        headers=HEADERS
    )

    if response.status_code != 200:
        return 0

    return len(response.json())


def get_contributor_count(owner, repo):

    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/contributors"
        "?per_page=100"
    )

    response = requests.get(
        url,
        headers=HEADERS
    )

    if response.status_code != 200:
        return 0

    return len(response.json())


def get_days_since_last_commit(owner, repo):

    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/commits?per_page=1"
    )

    response = requests.get(
        url,
        headers=HEADERS
    )

    if response.status_code != 200:
        return 0

    commits = response.json()

    if not commits:
        return 0

    commit_date = (
        commits[0]
        ["commit"]
        ["committer"]
        ["date"]
    )

    commit_time = datetime.fromisoformat(
        commit_date.replace("Z", "+00:00")
    )

    now = datetime.now(timezone.utc)

    return (now - commit_time).days
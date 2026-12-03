
import os
import requests

from django.conf import settings


def search_mobile(query):

    api_key = settings.SERPAPI_KEY

    if not api_key:
        return {
            "error": "SerpApi API key not configured"
        }

    url = "https://serpapi.com/search.json"

    params = {
        "engine": "google_shopping",
        "q": query,
        "location": "Delhi, India",
        "gl": "in",
        "hl": "en",
        "api_key": api_key
    }

    try:
        response = requests.get(
            url,
            params=params,
            timeout=30
        )

        response.raise_for_status()

        data = response.json()

        return data.get("shopping_results", [])

    except requests.RequestException as e:
        return {
            "error": str(e)
        }

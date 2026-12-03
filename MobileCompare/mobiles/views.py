from django.http import JsonResponse
from django.views.decorators.http import require_GET
from .services import search_mobile
from django.shortcuts import render


@require_GET
def test_search(request):

    query = request.GET.get("q", "").strip()

    if not query:
        return JsonResponse({
            "error": "Please enter mobile name"
        }, status=400)

    results = search_mobile(query)

    if isinstance(results, dict) and "error" in results:
        return JsonResponse(results, status=502)

    return JsonResponse({
        "query": query,
        "total_results": len(results),
        "results": results
    })


def home(request):
    return render(request, 'index.html')

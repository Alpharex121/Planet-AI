from typing import List, Dict, Any
import httpx

from app.config import settings


class WebSearchService:
    def __init__(self):
        self.serpapi_key = settings.serpapi_api_key
        self.brave_key = settings.brave_api_key
    
    async def search(self, query: str, num_results: int = 5) -> List[Dict[str, Any]]:
        """Perform web search using available provider"""
        if self.serpapi_key:
            return await self._search_serpapi(query, num_results)
        elif self.brave_key:
            return await self._search_brave(query, num_results)
        else:
            return []  # No web search configured
    
    async def _search_serpapi(self, query: str, num_results: int) -> List[Dict[str, Any]]:
        """Search using SerpAPI"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://serpapi.com/search",
                params={
                    "q": query,
                    "api_key": self.serpapi_key,
                    "num": num_results
                }
            )
            
            if response.status_code != 200:
                return []
            
            data = response.json()
            results = []
            
            for item in data.get("organic_results", [])[:num_results]:
                results.append({
                    "title": item.get("title", ""),
                    "snippet": item.get("snippet", ""),
                    "url": item.get("link", "")
                })
            
            return results
    
    async def _search_brave(self, query: str, num_results: int) -> List[Dict[str, Any]]:
        """Search using Brave Search API"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.search.brave.com/res/v1/web/search",
                params={"q": query, "count": num_results},
                headers={"X-Subscription-Token": self.brave_key}
            )
            
            if response.status_code != 200:
                return []
            
            data = response.json()
            results = []
            
            for item in data.get("web", {}).get("results", [])[:num_results]:
                results.append({
                    "title": item.get("title", ""),
                    "snippet": item.get("description", ""),
                    "url": item.get("url", "")
                })
            
            return results
    
    def format_search_results(self, results: List[Dict[str, Any]]) -> str:
        """Format search results as context string"""
        if not results:
            return ""
        
        formatted = "Web Search Results:\n\n"
        for i, result in enumerate(results, 1):
            formatted += f"{i}. {result['title']}\n"
            formatted += f"   {result['snippet']}\n"
            formatted += f"   URL: {result['url']}\n\n"
        
        return formatted

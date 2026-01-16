from typing import Dict, Any, List, Optional

from app.services.llm_service import LLMService
from app.services.vector_store import VectorStoreService
from app.services.web_search_service import WebSearchService


class WorkflowExecutor:
    def __init__(self):
        self.llm_service = LLMService()
        self.vector_store = VectorStoreService()
        self.web_search_service = WebSearchService()
    
    async def execute(self, query: str, workflow: Dict[str, Any]) -> Dict[str, Any]:
        """Execute a workflow with a given query"""
        nodes = workflow.get("nodes", [])
        edges = workflow.get("edges", [])
        
        # Build execution order
        execution_order = self._get_execution_order(nodes, edges)
        
        # Initialize context
        context = {
            "query": query,
            "kb_context": "",
            "web_context": "",
            "response": "",
            "sources": []
        }
        
        # Execute each node in order
        for node in execution_order:
            node_type = node.get("type")
            node_config = node.get("data", {}).get("config", {})
            
            if node_type == "userQuery":
                # User query is already in context
                pass
            
            elif node_type == "knowledgeBase":
                context = await self._execute_knowledge_base(node_config, context)
            
            elif node_type == "llmEngine":
                context = await self._execute_llm_engine(node_config, context)
            
            elif node_type == "output":
                # Output node - format response
                pass
        
        return {
            "content": context["response"],
            "sources": context["sources"]
        }
    
    def _get_execution_order(self, nodes: List[Dict], edges: List[Dict]) -> List[Dict]:
        """Get nodes in execution order using topological sort"""
        # Build adjacency list
        adjacency = {}
        in_degree = {}
        node_map = {}
        
        for node in nodes:
            node_id = node["id"]
            adjacency[node_id] = []
            in_degree[node_id] = 0
            node_map[node_id] = node
        
        for edge in edges:
            source = edge.get("source")
            target = edge.get("target")
            if source and target and source in adjacency:
                adjacency[source].append(target)
                in_degree[target] = in_degree.get(target, 0) + 1
        
        # Find starting nodes (in_degree = 0)
        queue = [node_id for node_id, degree in in_degree.items() if degree == 0]
        order = []
        
        while queue:
            node_id = queue.pop(0)
            order.append(node_map[node_id])
            
            for neighbor in adjacency.get(node_id, []):
                in_degree[neighbor] -= 1
                if in_degree[neighbor] == 0:
                    queue.append(neighbor)
        
        return order
    
    async def _execute_knowledge_base(
        self,
        config: Dict[str, Any],
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Execute knowledge base retrieval"""
        if not config.get("enabled", True):
            return context
        
        documents = config.get("documents", [])
        if not documents:
            return context
        
        # Search vector store
        try:
            results = self.vector_store.search(
                query=context["query"],
                knowledge_base_id="default",
                top_k=5
            )
            
            if results:
                # Build context from results
                kb_context = "Relevant information from documents:\n\n"
                for r in results:
                    kb_context += f"- {r['content']}\n\n"
                
                context["kb_context"] = kb_context
                context["sources"].append({
                    "name": "Knowledge Base",
                    "type": "document"
                })
        except Exception as e:
            print(f"Knowledge base search error: {e}")
        
        return context
    
    async def _execute_llm_engine(
        self,
        config: Dict[str, Any],
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Execute LLM generation"""
        model = config.get("model", "gpt-4")
        temperature = config.get("temperature", 0.7)
        max_tokens = config.get("maxTokens", 2048)
        system_prompt = config.get("systemPrompt", "You are a helpful AI assistant.")
        enable_web_search = config.get("enableWebSearch", False)
        enable_kb = config.get("enableKnowledgeBase", True)
        
        # Build combined context
        combined_context = ""
        
        if enable_kb and context["kb_context"]:
            combined_context += context["kb_context"] + "\n"
        
        # Perform web search if enabled
        if enable_web_search:
            try:
                web_results = await self.web_search_service.search(context["query"])
                if web_results:
                    web_context = self.web_search_service.format_search_results(web_results)
                    combined_context += web_context
                    context["sources"].append({
                        "name": "Web Search",
                        "type": "web"
                    })
            except Exception as e:
                print(f"Web search error: {e}")
        
        # Generate response
        try:
            response = await self.llm_service.generate(
                prompt=context["query"],
                system_prompt=system_prompt,
                model=model,
                temperature=temperature,
                max_tokens=max_tokens,
                context=combined_context if combined_context else None
            )
            context["response"] = response
        except Exception as e:
            context["response"] = f"Error generating response: {str(e)}"
        
        return context

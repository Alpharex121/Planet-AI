from typing import List, Dict, Any


class WorkflowValidator:
    def validate(self, nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Validate a workflow structure"""
        errors = []
        
        if not nodes:
            errors.append("Workflow is empty. Add at least one component.")
            return {"isValid": False, "errors": errors}
        
        # Count node types
        node_types = {}
        for node in nodes:
            node_type = node.get("type", "unknown")
            node_types[node_type] = node_types.get(node_type, 0) + 1
        
        # Check required components
        if node_types.get("userQuery", 0) == 0:
            errors.append("Workflow must have a User Query component as entry point")
        elif node_types.get("userQuery", 0) > 1:
            errors.append("Workflow can only have one User Query component")
        
        if node_types.get("output", 0) == 0:
            errors.append("Workflow must have an Output component as exit point")
        elif node_types.get("output", 0) > 1:
            errors.append("Workflow can only have one Output component")
        
        if node_types.get("llmEngine", 0) == 0:
            errors.append("Workflow must have an LLM Engine component")
        elif node_types.get("llmEngine", 0) > 1:
            errors.append("Workflow can only have one LLM Engine component")
        
        # Check connections
        node_ids = {node["id"] for node in nodes}
        connected_sources = set()
        connected_targets = set()
        
        for edge in edges:
            source = edge.get("source")
            target = edge.get("target")
            
            if source:
                connected_sources.add(source)
            if target:
                connected_targets.add(target)
        
        # Check User Query has outgoing edge
        user_query_nodes = [n for n in nodes if n.get("type") == "userQuery"]
        for uq_node in user_query_nodes:
            if uq_node["id"] not in connected_sources:
                errors.append("User Query must be connected to another component")
        
        # Check Output has incoming edge
        output_nodes = [n for n in nodes if n.get("type") == "output"]
        for output_node in output_nodes:
            if output_node["id"] not in connected_targets:
                errors.append("Output must receive input from another component")
        
        # Check all nodes are connected (for workflows with > 1 node)
        if len(nodes) > 1:
            all_connected = connected_sources.union(connected_targets)
            for node in nodes:
                if node["id"] not in all_connected:
                    label = node.get("data", {}).get("label", "Unknown")
                    errors.append(f'Component "{label}" is not connected to the workflow')
        
        return {
            "isValid": len(errors) == 0,
            "errors": errors
        }

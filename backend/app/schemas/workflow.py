from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime


class NodeConfig(BaseModel):
    """Generic node configuration"""
    pass


class NodeDataContent(BaseModel):
    label: str
    config: Dict[str, Any]


class NodeData(BaseModel):
    id: str
    type: str
    position: Dict[str, float]
    data: NodeDataContent


class EdgeData(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None


class WorkflowCreate(BaseModel):
    name: str = "Untitled Workflow"
    nodes: List[NodeData] = []
    edges: List[EdgeData] = []


class WorkflowUpdate(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    nodes: Optional[List[NodeData]] = None
    edges: Optional[List[EdgeData]] = None


class WorkflowResponse(BaseModel):
    id: str
    name: str
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None

    class Config:
        from_attributes = True


class WorkflowValidateRequest(BaseModel):
    nodes: List[NodeData]
    edges: List[EdgeData]


class WorkflowValidateResponse(BaseModel):
    isValid: bool
    errors: List[str]


class WorkflowExecuteRequest(BaseModel):
    query: str
    workflow: Dict[str, Any]


class WorkflowExecuteResponse(BaseModel):
    content: str
    sources: List[Dict[str, Any]] = []

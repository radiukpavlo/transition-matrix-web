"""Pydantic schemas for API requests and responses."""

from pydantic import BaseModel
from typing import Optional


class TransitionRequest(BaseModel):
    """Request body for transition matrix computation."""
    basis_ids: list[int]
    pinv_method: str = "svd"
    compare_to: str = "mm4"


class LineConfig(BaseModel):
    """Configuration for the 2D separation line."""
    c1: list[float]
    ck: list[float]
    k: int = 5


class HyperplaneRequest(BaseModel):
    """Request body for hyperplane computation."""
    line: LineConfig
    pinv_method: str = "svd"
    fit_method: str = "differential_evolution"
    random_state: int = 42


class MDSRequest(BaseModel):
    """Request body for MDS computation."""
    source: str = "mm5_provided"  # mm5_provided, compute_mm5, compute_fm5, compute_mm4
    n_components: int = 2
    metric: bool = True
    n_init: int = 4
    max_iter: int = 300

"""Hyperplane computation endpoints."""

from fastapi import APIRouter
from ..models.schemas import HyperplaneRequest
from ..core.hyperplane import compute_hyperplane

router = APIRouter(prefix="/hyperplane", tags=["hyperplane"])


@router.post("/compute")
def compute_hyperplane_endpoint(request: HyperplaneRequest):
    """Compute hyperplane from 2D line endpoints.
    
    Returns transition matrix, 5D points, hyperplane coefficients,
    and validation table.
    """
    result = compute_hyperplane(
        c1=request.line.c1,
        ck=request.line.ck,
        k=request.line.k,
        pinv_method=request.pinv_method,
        fit_method=request.fit_method,
        random_state=request.random_state
    )
    
    return result

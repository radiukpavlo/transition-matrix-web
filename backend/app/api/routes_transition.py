"""Transition matrix computation endpoints."""

from fastapi import APIRouter
from ..models.schemas import TransitionRequest
from ..core.transition import compute_transition_example, format_transition_response
from ..core.mds import compute_mds
from ..core.csv_loader import load_fm_vectors, load_mm_vectors_4d

router = APIRouter(prefix="/transition", tags=["transition"])


@router.post("/compute")
def compute_transition(request: TransitionRequest):
    """Compute transition matrix for given basis IDs.
    
    Returns transition matrix T, predictions, and diffs for all vectors.
    """
    result = compute_transition_example(
        basis_ids=request.basis_ids,
        pinv_method=request.pinv_method
    )
    
    response = format_transition_response(result)
    
    # Add MDS coordinates for visualization
    fm_df, fm_vectors = load_fm_vectors()
    mm_df, mm_vectors = load_mm_vectors_4d()
    
    fm_mds = compute_mds(fm_vectors)
    mm_mds = compute_mds(mm_vectors)
    
    fm_mds_list = []
    mm_mds_list = []
    
    for i in range(len(fm_df)):
        fm_row = fm_df.iloc[i]
        mm_row = mm_df.iloc[i]
        
        fm_mds_list.append({
            "id": int(fm_row["id"]),
            "class": int(fm_row["class"]),
            "x": float(fm_mds[i, 0]),
            "y": float(fm_mds[i, 1]),
            "is_basis": int(fm_row["id"]) in request.basis_ids
        })
        
        mm_mds_list.append({
            "id": int(mm_row["id"]),
            "class": int(mm_row["class"]),
            "x": float(mm_mds[i, 0]),
            "y": float(mm_mds[i, 1]),
            "is_basis": int(mm_row["id"]) in request.basis_ids
        })
    
    response["fm_mds"] = fm_mds_list
    response["mm_mds"] = mm_mds_list
    response["basis_ids"] = request.basis_ids
    
    return response

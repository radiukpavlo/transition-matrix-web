"""Data endpoints for serving raw CSV data."""

from fastapi import APIRouter
from ..core.csv_loader import (
    load_fm_vectors,
    load_mm_vectors_4d,
    load_mm_vectors_5d,
    load_mds_coords
)
from ..core.mds import compute_mds

router = APIRouter(prefix="/data", tags=["data"])


@router.get("/fm5")
def get_fm_vectors():
    """Get FM 5D vectors."""
    df, _ = load_fm_vectors()
    return df.to_dict(orient="records")


@router.get("/mm4")
def get_mm_vectors_4d():
    """Get MM 4D vectors."""
    df, _ = load_mm_vectors_4d()
    return df.to_dict(orient="records")


@router.get("/mm5")
def get_mm_vectors_5d():
    """Get MM 5D vectors."""
    df, _ = load_mm_vectors_5d()
    return df.to_dict(orient="records")


@router.get("/mds2")
def get_mds_coords(source: str = "mm5_provided"):
    """Get 2D MDS coordinates.
    
    Args:
        source: Data source for MDS:
            - mm5_provided: Use pre-computed coords from CSV
            - compute_mm5: Compute from MM 5D vectors
            - compute_fm5: Compute from FM 5D vectors
            - compute_mm4: Compute from MM 4D vectors
    """
    if source == "mm5_provided":
        df, _ = load_mds_coords()
        return df.to_dict(orient="records")
    
    if source == "compute_mm5":
        mm5_df, mm5_vectors = load_mm_vectors_5d()
        coords = compute_mds(mm5_vectors)
    elif source == "compute_fm5":
        fm_df, fm_vectors = load_fm_vectors()
        coords = compute_mds(fm_vectors)
        mm5_df = fm_df  # Use FM df for ids/classes
    elif source == "compute_mm4":
        mm4_df, mm4_vectors = load_mm_vectors_4d()
        coords = compute_mds(mm4_vectors)
        mm5_df = mm4_df  # Use MM4 df for ids/classes
    else:
        return {"error": f"Unknown source: {source}"}
    
    # Combine with ids and classes
    result = []
    source_df = mm5_df if source != "compute_fm5" else fm_df
    for i in range(len(coords)):
        row = source_df.iloc[i]
        result.append({
            "id": int(row["id"]),
            "class": int(row["class"]),
            "x1": float(coords[i, 0]),
            "x2": float(coords[i, 1])
        })
    
    return result

"""Transition matrix example computations."""

import numpy as np
from .csv_loader import load_fm_vectors, load_mm_vectors_4d, get_vectors_by_ids
from .linalg import compute_transition_matrix, compute_distances, svd_pinv


def compute_transition_example(
    basis_ids: list[int],
    pinv_method: str = "svd"
) -> dict:
    """Compute transition matrix and predictions for given basis IDs.
    
    Args:
        basis_ids: List of vector IDs to use as basis (1-indexed)
        pinv_method: Method for pseudoinverse ("svd" or "pinv")
        
    Returns:
        Dictionary containing:
        - T: Transition matrix (5x4)
        - A_basis: FM basis vectors
        - B_basis: MM basis vectors  
        - A_plus: Pseudoinverse of A_basis
        - predictions: All 15 FM vectors transformed to MM space
        - diffs: Euclidean distances between predictions and ground truth
        - fm_df: FM DataFrame
        - mm_df: MM DataFrame
    """
    # Load data
    fm_df, fm_vectors = load_fm_vectors()
    mm_df, mm_vectors = load_mm_vectors_4d()
    
    # Extract basis vectors
    A_basis = get_vectors_by_ids(fm_vectors, basis_ids, fm_df)
    B_basis = get_vectors_by_ids(mm_vectors, basis_ids, mm_df)
    
    # Compute pseudoinverse
    if pinv_method == "svd":
        A_plus = svd_pinv(A_basis)
    else:
        A_plus = np.linalg.pinv(A_basis)
    
    # Compute transition matrix T = A^+ B
    T = compute_transition_matrix(A_basis, B_basis, method=pinv_method)
    
    # Transform all FM vectors to MM space: B' = A_full @ T
    predictions = fm_vectors @ T
    
    # Compute distances between predictions and ground truth
    diffs = compute_distances(predictions, mm_vectors)
    
    return {
        "T": T,
        "A_basis": A_basis,
        "B_basis": B_basis,
        "A_plus": A_plus,
        "predictions": predictions,
        "diffs": diffs,
        "fm_df": fm_df,
        "mm_df": mm_df
    }


def format_transition_response(result: dict) -> dict:
    """Format transition computation result for API response.
    
    Args:
        result: Output from compute_transition_example
        
    Returns:
        JSON-serializable dictionary
    """
    fm_df = result["fm_df"]
    mm_df = result["mm_df"]
    predictions = result["predictions"]
    diffs = result["diffs"]
    
    # Build comparison table
    table_rows = []
    for i in range(len(fm_df)):
        row = fm_df.iloc[i]
        mm_row = mm_df.iloc[i]
        table_rows.append({
            "id": int(row["id"]),
            "class": int(row["class"]),
            "mm": {
                "m1": float(mm_row["m1"]),
                "m2": float(mm_row["m2"]),
                "m3": float(mm_row["m3"]),
                "m4": float(mm_row["m4"])
            },
            "predicted": {
                "p1": float(predictions[i, 0]),
                "p2": float(predictions[i, 1]),
                "p3": float(predictions[i, 2]),
                "p4": float(predictions[i, 3])
            },
            "diff": float(diffs[i])
        })
    
    return {
        "T": result["T"].tolist(),
        "A_basis": result["A_basis"].tolist(),
        "B_basis": result["B_basis"].tolist(),
        "A_plus": result["A_plus"].tolist(),
        "table": table_rows,
        "total_diff": float(np.sum(diffs)),
        "mean_diff": float(np.mean(diffs))
    }

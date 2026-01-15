"""Hyperplane construction from 2D line to 5D plane."""

import numpy as np
from scipy.optimize import differential_evolution
from .csv_loader import load_mm_vectors_5d, load_mds_coords
from .linalg import compute_transition_matrix
from .config import RANDOM_STATE


def line_points(c1: np.ndarray, ck: np.ndarray, k: int) -> np.ndarray:
    """Generate k evenly spaced points on the line segment from c1 to ck.
    
    Formula: c_i = c1 + (i-1)/(k-1) * (ck - c1), i = 1..k
    
    Args:
        c1: First endpoint (2D)
        ck: Last endpoint (2D)
        k: Number of points
        
    Returns:
        Array of shape (k, 2)
    """
    c1 = np.asarray(c1)
    ck = np.asarray(ck)
    
    if k == 1:
        return c1.reshape(1, -1)
    
    points = np.zeros((k, len(c1)))
    for i in range(k):
        t = i / (k - 1)
        points[i] = c1 + t * (ck - c1)
    
    return points


def compute_hyperplane_coefficients_de(
    c_star: np.ndarray,
    random_state: int = RANDOM_STATE
) -> tuple[np.ndarray, float]:
    """Compute hyperplane coefficients using differential evolution.
    
    Minimizes: sum((w·c_i - b)^2) for all c_i in c_star
    
    Args:
        c_star: 5D points on the hyperplane (k x 5)
        random_state: Random seed for reproducibility
        
    Returns:
        Tuple of (w, b) where w is 5D normal vector, b is offset
    """
    n_dims = c_star.shape[1]
    
    def objective(params):
        w = params[:n_dims]
        b = params[n_dims]
        errors = np.dot(c_star, w) - b
        return np.sum(errors ** 2)
    
    # Bounds for w and b: [-1, 1]
    bounds = [(-1, 1)] * n_dims + [(-1, 1)]
    
    result = differential_evolution(
        objective,
        bounds,
        seed=random_state,
        maxiter=1000,
        tol=1e-10,
        polish=True
    )
    
    w = result.x[:n_dims]
    b = result.x[n_dims]
    
    return w, b


def compute_validation_scores(
    mm5_vectors: np.ndarray,
    w: np.ndarray,
    b: float,
    mm5_df
) -> list[dict]:
    """Compute validation scores for each 5D vector.
    
    Score: s_j = w · x_j - b
    
    Args:
        mm5_vectors: MM 5D vectors (15 x 5)
        w: Hyperplane normal vector (5D)
        b: Hyperplane offset
        mm5_df: DataFrame with id and class columns
        
    Returns:
        List of validation table rows
    """
    scores = np.dot(mm5_vectors, w) - b
    
    rows = []
    for i in range(len(scores)):
        row = mm5_df.iloc[i]
        rows.append({
            "id": int(row["id"]),
            "class": int(row["class"]),
            "b1": float(row["b1"]),
            "b2": float(row["b2"]),
            "b3": float(row["b3"]),
            "b4": float(row["b4"]),
            "b5": float(row["b5"]),
            "score": float(scores[i]),
            "sign": "+" if scores[i] >= 0 else "-"
        })
    
    return rows


def compute_hyperplane(
    c1: list[float],
    ck: list[float],
    k: int = 5,
    pinv_method: str = "svd",
    fit_method: str = "differential_evolution",
    random_state: int = RANDOM_STATE
) -> dict:
    """Compute hyperplane from 2D line to 5D.
    
    Steps:
    1. Generate k points on 2D line segment
    2. Compute transition matrix T = A_2D^+ B_5D
    3. Map 2D points to 5D: c* = c @ T
    4. Fit hyperplane using differential evolution
    5. Validate against all MM 5D vectors
    
    Args:
        c1: First endpoint [x1, x2]
        ck: Last endpoint [x1, x2]
        k: Number of line points
        pinv_method: Method for pseudoinverse
        fit_method: Method for fitting hyperplane
        random_state: Random seed
        
    Returns:
        Dictionary with all results
    """
    # Load data
    mm5_df, mm5_vectors = load_mm_vectors_5d()
    mds_df, mds_coords = load_mds_coords()
    
    # Step 1: Generate 2D line points
    c1_arr = np.array(c1)
    ck_arr = np.array(ck)
    c_points_2d = line_points(c1_arr, ck_arr, k)
    
    # Step 2: Compute transition matrix T = A_2D^+ B_5D
    T = compute_transition_matrix(mds_coords, mm5_vectors, method=pinv_method)
    
    # Step 3: Map 2D points to 5D
    c_star_5d = c_points_2d @ T
    
    # Step 4: Compute hyperplane coefficients
    w, b = compute_hyperplane_coefficients_de(c_star_5d, random_state)
    
    # Step 5: Compute validation scores
    validation_table = compute_validation_scores(mm5_vectors, w, b, mm5_df)
    
    # Check class separation
    class1_signs = [r["sign"] for r in validation_table if r["class"] == 1]
    class2_signs = [r["sign"] for r in validation_table if r["class"] == 2]
    class3_signs = [r["sign"] for r in validation_table if r["class"] == 3]
    
    class1_consistent = len(set(class1_signs)) == 1
    other_consistent = len(set(class2_signs + class3_signs)) == 1
    properly_separated = class1_consistent and other_consistent and class1_signs[0] != class2_signs[0]
    
    return {
        "T": T.tolist(),
        "c_points_2d": c_points_2d.tolist(),
        "c_star_5d": c_star_5d.tolist(),
        "w": w.tolist(),
        "b": float(b),
        "validation_table": validation_table,
        "properly_separated": properly_separated
    }

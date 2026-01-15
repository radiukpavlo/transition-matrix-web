"""Linear algebra utilities for transition matrix computations."""

import numpy as np


def svd_pinv(A: np.ndarray, rcond: float = 1e-15) -> np.ndarray:
    """Compute Moore-Penrose pseudoinverse using SVD.
    
    A = U Σ V^T
    A^+ = V Σ^+ U^T
    
    Args:
        A: Input matrix of shape (m, n)
        rcond: Cutoff ratio for small singular values
        
    Returns:
        Pseudoinverse A^+ of shape (n, m)
    """
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    
    # Compute reciprocals of singular values, zeroing out small ones
    cutoff = rcond * np.max(s)
    s_inv = np.where(s > cutoff, 1.0 / s, 0.0)
    
    # A^+ = V Σ^+ U^T
    # Note: Vt is already V^T, so V = Vt.T
    return Vt.T @ np.diag(s_inv) @ U.T


def compute_transition_matrix(A: np.ndarray, B: np.ndarray, method: str = "svd") -> np.ndarray:
    """Compute transition matrix T = A^+ B.
    
    Args:
        A: Source space vectors (n x k)
        B: Target space vectors (n x l)
        method: Method for pseudoinverse ("svd" or "pinv")
        
    Returns:
        Transition matrix T of shape (k x l)
    """
    if method == "svd":
        A_plus = svd_pinv(A)
    else:
        A_plus = np.linalg.pinv(A)
    
    return A_plus @ B


def euclidean_distance(a: np.ndarray, b: np.ndarray) -> float:
    """Compute Euclidean distance between two vectors."""
    return float(np.linalg.norm(a - b))


def compute_distances(predictions: np.ndarray, ground_truth: np.ndarray) -> np.ndarray:
    """Compute Euclidean distances between corresponding rows.
    
    Args:
        predictions: Predicted vectors (n x d)
        ground_truth: Ground truth vectors (n x d)
        
    Returns:
        Array of distances (n,)
    """
    return np.linalg.norm(predictions - ground_truth, axis=1)

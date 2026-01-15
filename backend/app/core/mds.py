"""MDS (Multidimensional Scaling) computations."""

import numpy as np
from sklearn.manifold import MDS
from .config import RANDOM_STATE


def compute_mds(
    X: np.ndarray,
    n_components: int = 2,
    metric: bool = True,
    n_init: int = 4,
    max_iter: int = 300,
    random_state: int = RANDOM_STATE
) -> np.ndarray:
    """Compute MDS embedding of high-dimensional data.
    
    Args:
        X: Input data matrix (n_samples x n_features)
        n_components: Number of dimensions for output
        metric: If True, use metric MDS; else non-metric
        n_init: Number of times to run with different initializations
        max_iter: Maximum number of iterations
        random_state: Random seed for reproducibility
        
    Returns:
        Embedded coordinates (n_samples x n_components)
    """
    mds = MDS(
        n_components=n_components,
        metric=metric,
        n_init=n_init,
        max_iter=max_iter,
        random_state=random_state,
        normalized_stress="auto"
    )
    return mds.fit_transform(X)

"""CSV data loader for all input datasets."""

import pandas as pd
import numpy as np
from .config import DATA_DIR


def load_fm_vectors() -> tuple[pd.DataFrame, np.ndarray]:
    """Load FM vectors (5D) from CSV.
    
    Returns:
        Tuple of (DataFrame with all columns, numpy array of just the vector components)
    """
    df = pd.read_csv(DATA_DIR / "fm_vectors_5d.csv")
    vectors = df[["a1", "a2", "a3", "a4", "a5"]].values
    return df, vectors


def load_mm_vectors_5d() -> tuple[pd.DataFrame, np.ndarray]:
    """Load MM vectors (5D) from CSV.
    
    Returns:
        Tuple of (DataFrame with all columns, numpy array of just the vector components)
    """
    df = pd.read_csv(DATA_DIR / "mm_vectors_5d.csv")
    vectors = df[["b1", "b2", "b3", "b4", "b5"]].values
    return df, vectors


def load_mm_vectors_4d() -> tuple[pd.DataFrame, np.ndarray]:
    """Load MM vectors (4D) from CSV.
    
    Returns:
        Tuple of (DataFrame with all columns, numpy array of just the vector components)
    """
    df = pd.read_csv(DATA_DIR / "mm_vectors_4d.csv")
    vectors = df[["m1", "m2", "m3", "m4"]].values
    return df, vectors


def load_mds_coords() -> tuple[pd.DataFrame, np.ndarray]:
    """Load pre-computed 2D MDS coordinates from CSV.
    
    Returns:
        Tuple of (DataFrame with all columns, numpy array of just the 2D coords)
    """
    df = pd.read_csv(DATA_DIR / "mds_A_2d_from_mm5.csv")
    coords = df[["x1", "x2"]].values
    return df, coords


def get_vectors_by_ids(vectors: np.ndarray, ids: list[int], df: pd.DataFrame) -> np.ndarray:
    """Extract vectors by their IDs.
    
    Args:
        vectors: Full array of vectors
        ids: List of IDs to extract (1-indexed)
        df: DataFrame containing the 'id' column
        
    Returns:
        Subset of vectors matching the IDs
    """
    indices = df[df["id"].isin(ids)].index.tolist()
    return vectors[indices]

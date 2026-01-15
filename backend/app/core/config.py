"""Configuration settings for the backend application."""

from pathlib import Path

# Project paths
PROJECT_ROOT = Path(__file__).parent.parent.parent.parent
DATA_DIR = PROJECT_ROOT / "data"

# Random state for reproducibility
RANDOM_STATE = 42

# API settings
API_PREFIX = "/api"

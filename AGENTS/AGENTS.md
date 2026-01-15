# Implementation Plan for Transition Matrix Web Project

This document outlines the detailed step-by-step plan to build the web application as specified in `PROMPT.md`.

## Phase 1: Environment Setup & Project Initialization
- [ ] **Project Structure**: Create the following directory structure:
  ```
  /backend
    /app
      /api
      /core
      /models
  /frontend
    /src
      /components
      /pages
      /api
  /data
  /scripts
  ```
- [ ] **Backend Setup**:
  - [ ] Create `backend/pyproject.toml` for Python dependencies (`fastapi`, `uvicorn`, `numpy`, `scipy`, `scikit-learn`, `pandas`).
  - [ ] Create `scripts/dev_backend.bat` to handle venv creation and dependency installation.
- [ ] **Frontend Setup**:
  - [ ] Initialize a React + TypeScript + Vite project in `/frontend`.
  - [ ] Install dependencies: `plotly.js-dist-min`, `react-plotly.js`, `ag-grid-react`, `ag-grid-community`, `axios`.
  - [ ] Create `scripts/dev_frontend.bat`.
- [ ] **Docker Integration**: Create `docker-compose.yml` defining services for backend and frontend.

## Phase 2: Data Ingestion
- [ ] **Create Data Files**: Create the following CSV files in `/data` with exact content from `PROMPT.md`:
  - [ ] `data/fm_vectors_5d.csv`
  - [ ] `data/mm_vectors_5d.csv`
  - [ ] `data/mm_vectors_4d.csv`
  - [ ] `data/mds_A_2d_from_mm5.csv`
- [ ] **Backend Loader**: Implement `backend/app/core/csv_loader.py` to read these files into Pandas DataFrames/NumPy arrays.
- [ ] **Verification**: Add a simple test script to print shapes of loaded data.

## Phase 3: Backend Core Mathematics
- [ ] **Linear Algebra**: Implement `backend/app/core/linalg.py`:
  - [ ] `svd_pinv(A)`: Compute Moore-Penrose pseudoinverse via SVD.
  - [ ] `compute_transition_matrix(A, B)`: Returns $T = A^+ B$.
- [ ] **Transition Logic**: Implement `backend/app/core/transition.py`:
  - [ ] Logic to select basis rows based on IDs.
  - [ ] Compute $T$ for given basis.
  - [ ] Transform all vectors: $B' = A_{full} T$.
  - [ ] Compute Euclidean distances (Diff) between $B'$ and ground truth.
- [ ] **Hyperplane Logic**: Implement `backend/app/core/hyperplane.py`:
  - [ ] `line_points(c1, ck, k)`: IDW or linear interpolation for 2D points.
  - [ ] `compute_hyperplane(...)`:
    - Generate 2D points.
    - Compute $T_{hyp} = A_{2D}^+ B_{5D}$.
    - Map 2D points to 5D: $C^*_{5D} = C_{2D} T_{hyp}$.
    - Solve for $w, b$ using Differential Evolution (minimize squared error).
- [ ] **Regression Tests**: Create `backend/tests/` to verify exact numerical outputs against `PROMPT.md` examples (Example 1 & 2).

## Phase 4: Backend API Development
- [ ] **API Scaffolding**: Setup `backend/app/main.py` with CORS middleware.
- [ ] **Endpoints**:
  - [ ] `GET /api/data/*`: Serve raw data for frontend plots.
  - [ ] `POST /api/transition/compute`: Accepts basis IDs, returns T matrix, predictions, and diffs.
  - [ ] `POST /api/hyperplane/compute`: Accepts line endpoints, returns 5D points, w, b, and validation table.

## Phase 5: Frontend Components
- [ ] **Layout**: Create a clean, responsive layout structure.
- [ ] **ScatterPlot Component**: wrapper around `react-plotly.js` for 2D/3D scattering. Support clicking/hovering.
- [ ] **Heatmap Component**: Visualizing the Transition Matrix T.
- [ ] **Results Table**: Using AG Grid to show data comparisons (FM vs MM, Diff).
- [ ] **Line Editor**: A specialized 2D plot allowing dragging of two endpoint markers.

## Phase 6: Feature Implementation - Transition Matrix
- [ ] **Page Setup**: Create `TransitionMatrixPage.tsx`.
- [ ] **Interactivity**:
  - [ ] Allow user to select Basis IDs (Presets: "First 3", "First 9", or Custom).
  - [ ] Trigger API call on selection change.
  - [ ] Update Heatmap, Scatterplots, and Table with response data.
- [ ] **Styling**: Ensure professional look (gradients, spacing).

## Phase 7: Feature Implementation - HITL Hyperplane
- [ ] **Page Setup**: Create `HyperplanePage.tsx`.
- [ ] **Interactivity**:
  - [ ] Draw the base 2D MDS plot.
  - [ ] Overlay the draggable line (2 endpoints).
  - [ ] Trigger API call `compute_hyperplane` on drag end.
  - [ ] Display $w, b$ and the Validation Table (checking class separation).
- [ ] **Visual Feedback**: Color code the validation table (Green/Red for correct separation, Red for error).

## Phase 8: Packaging & Docs
- [ ] **Scripts**: Finalize `dev_all.ps1` to launch everything.
- [ ] **README**: Document how to run via Docker vs Scripts.
- [ ] **Manual Testing**: Walk through the PDF examples using the UI to ensure reproducibility.

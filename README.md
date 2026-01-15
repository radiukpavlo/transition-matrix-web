# Transition Matrix Web Application

A fully interactive web application that reproduces the numerical examples from `num_example.pdf`, demonstrating:

1. **Transition Matrix (FM → MM)** - Compute transition matrices using Moore-Penrose pseudoinverse via SVD
2. **Human-in-the-Loop Hyperplane** - Draw separating lines in 2D and compute 5D hyperplanes

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
docker compose up --build
```

Then open:

- Frontend: <http://localhost:5173>
- API Docs: <http://localhost:8000/docs>

### Option 2: Manual Setup (Windows)

#### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Or use the provided scripts:

```powershell
.\scripts\dev_all.ps1
```

## 📂 Project Structure

```bash
project-root/
├── backend/
│   ├── app/
│   │   ├── api/           # FastAPI routes
│   │   ├── core/          # Math and data loading
│   │   └── models/        # Pydantic schemas
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page layouts
│   │   └── api/           # API client
│   └── package.json
├── data/                  # CSV data files
├── scripts/               # Windows launch scripts
└── docker-compose.yml
```

## 🔬 Features

### Transition Matrix Page

- Select basis vectors (presets or custom)
- View transition matrix as heatmap
- Interactive MDS scatter plots
- Comparison table with predictions vs ground truth

### HITL Hyperplane Page

- Interactive 2D line editor
- Drag endpoints to define separation line
- Real-time 5D hyperplane computation
- Validation table with class separation indicators

## 🧮 Mathematics

Core formulas implemented:

- **Transition Matrix:** T = A⁺B (using SVD-based pseudoinverse)
- **Hyperplane:** w·x - b = 0 (fitted via Differential Evolution)
- **MDS:** Multidimensional Scaling for 2D visualization

## 📊 Data Files

- `fm_vectors_5d.csv` - Formal Model vectors (15 × 5D)
- `mm_vectors_5d.csv` - Mental Model vectors (15 × 5D)
- `mm_vectors_4d.csv` - Mental Model vectors (15 × 4D)
- `mds_A_2d_from_mm5.csv` - Pre-computed 2D MDS coordinates

## 🛠️ Tech Stack

- **Backend:** Python 3.11+, FastAPI, NumPy, SciPy, scikit-learn, pandas
- **Frontend:** React, TypeScript, Vite, Plotly.js, AG Grid
- **Deployment:** Docker Compose

## 📝 License

MIT License

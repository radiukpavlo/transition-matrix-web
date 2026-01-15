import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import TransitionMatrixPage from './pages/TransitionMatrixPage';
import HyperplanePage from './pages/HyperplanePage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="main-nav">
          <div className="nav-brand">
            <span className="logo">T</span>
            <span className="title">Transition Matrix</span>
          </div>
          <div className="nav-links">
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
              Transition Matrix
            </NavLink>
            <NavLink to="/hyperplane" className={({ isActive }) => isActive ? 'active' : ''}>
              HITL Hyperplane
            </NavLink>
          </div>
        </nav>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<TransitionMatrixPage />} />
            <Route path="/hyperplane" element={<HyperplanePage />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>Transition Matrix Web Application — Educational Reference Implementation</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;

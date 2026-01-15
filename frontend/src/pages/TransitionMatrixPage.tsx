import { useState, useEffect } from 'react';
import { computeTransition } from '../api/client';
import ScatterPlot from '../components/ScatterPlot';
import MatrixHeatmap from '../components/MatrixHeatmap';
import BasisSelector from '../components/BasisSelector';
import ResultsTable from '../components/ResultsTable';

interface TransitionResult {
    T: number[][];
    A_basis: number[][];
    B_basis: number[][];
    A_plus: number[][];
    table: {
        id: number;
        class: number;
        mm: { m1: number; m2: number; m3: number; m4: number };
        predicted: { p1: number; p2: number; p3: number; p4: number };
        diff: number;
    }[];
    total_diff: number;
    mean_diff: number;
    fm_mds: { id: number; class: number; x: number; y: number; is_basis: boolean }[];
    mm_mds: { id: number; class: number; x: number; y: number; is_basis: boolean }[];
    basis_ids: number[];
}

export default function TransitionMatrixPage() {
    const [basisIds, setBasisIds] = useState<number[]>([3, 8, 13]);
    const [result, setResult] = useState<TransitionResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await computeTransition({ basis_ids: basisIds });
                setResult(response.data);
            } catch (err) {
                setError('Failed to compute transition matrix. Is the backend running?');
                console.error(err);
            }
            setLoading(false);
        };

        fetchData();
    }, [basisIds]);

    return (
        <div className="page transition-page">
            <header className="page-header">
                <h1>Transition Matrix (FM → MM)</h1>
                <p>Compute the transition matrix T using Moore-Penrose pseudoinverse via SVD</p>
            </header>

            <div className="page-content">
                <aside className="sidebar">
                    <BasisSelector selectedIds={basisIds} onChange={setBasisIds} />

                    {result && (
                        <div className="stats-card">
                            <h4>Statistics</h4>
                            <p><strong>Total Diff:</strong> {result.total_diff.toFixed(6)}</p>
                            <p><strong>Mean Diff:</strong> {result.mean_diff.toFixed(6)}</p>
                            <p><strong>Basis Size:</strong> {basisIds.length}</p>
                        </div>
                    )}
                </aside>

                <main className="main-content">
                    {loading && <div className="loading">Computing...</div>}
                    {error && <div className="error">{error}</div>}

                    {result && !loading && (
                        <>
                            <section className="visualization-section">
                                <h2>Transition Matrix T</h2>
                                <MatrixHeatmap
                                    matrix={result.T}
                                    title={`T (${result.T.length}×${result.T[0]?.length})`}
                                    xLabels={['m₁', 'm₂', 'm₃', 'm₄']}
                                    yLabels={['a₁', 'a₂', 'a₃', 'a₄', 'a₅']}
                                />
                            </section>

                            <section className="plots-section">
                                <h2>MDS Visualizations</h2>
                                <div className="plots-grid">
                                    <ScatterPlot
                                        data={result.fm_mds}
                                        title="FM Vectors (5D → 2D MDS)"
                                        xLabel="MDS₁"
                                        yLabel="MDS₂"
                                        showBasisMarkers={true}
                                        width={450}
                                        height={400}
                                    />
                                    <ScatterPlot
                                        data={result.mm_mds}
                                        title="MM Vectors (4D → 2D MDS)"
                                        xLabel="MDS₁"
                                        yLabel="MDS₂"
                                        showBasisMarkers={true}
                                        width={450}
                                        height={400}
                                    />
                                </div>
                            </section>

                            <section className="table-section">
                                <h2>Predictions vs Ground Truth</h2>
                                <ResultsTable data={result.table} basisIds={basisIds} />
                            </section>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

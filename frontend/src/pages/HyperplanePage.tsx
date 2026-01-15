import { useState, useEffect, useCallback } from 'react';
import { getMdsCoords, computeHyperplane } from '../api/client';
import LineEditor2D from '../components/LineEditor2D';
import ValidationTable from '../components/ValidationTable';
import MatrixHeatmap from '../components/MatrixHeatmap';

interface MdsPoint {
    id: number;
    class: number;
    x1: number;
    x2: number;
}

interface HyperplaneResult {
    T: number[][];
    c_points_2d: number[][];
    c_star_5d: number[][];
    w: number[];
    b: number;
    validation_table: {
        id: number;
        class: number;
        b1: number;
        b2: number;
        b3: number;
        b4: number;
        b5: number;
        score: number;
        sign: string;
    }[];
    properly_separated: boolean;
}

export default function HyperplanePage() {
    const [mdsData, setMdsData] = useState<MdsPoint[]>([]);
    const [result, setResult] = useState<HyperplaneResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [numPoints, setNumPoints] = useState(5);

    // Load MDS data on mount
    useEffect(() => {
        const loadMds = async () => {
            try {
                const response = await getMdsCoords('mm5_provided');
                setMdsData(response.data);
            } catch (err) {
                setError('Failed to load MDS data. Is the backend running?');
                console.error(err);
            }
        };
        loadMds();
    }, []);

    const handleLineChange = useCallback(async (c1: [number, number], ck: [number, number]) => {
        setLoading(true);
        setError(null);
        try {
            const response = await computeHyperplane({
                line: { c1, ck, k: numPoints },
                pinv_method: 'svd',
                fit_method: 'differential_evolution',
                random_state: 42,
            });
            setResult(response.data);
        } catch (err) {
            setError('Failed to compute hyperplane.');
            console.error(err);
        }
        setLoading(false);
    }, [numPoints]);

    // Initial computation
    useEffect(() => {
        if (mdsData.length > 0) {
            handleLineChange([2, -4], [-4, 1]);
        }
    }, [mdsData, handleLineChange]);

    return (
        <div className="page hyperplane-page">
            <header className="page-header">
                <h1>Human-in-the-Loop Hyperplane</h1>
                <p>Draw a separating line in 2D and compute the corresponding 5D hyperplane</p>
            </header>

            <div className="page-content">
                <aside className="sidebar">
                    <div className="controls-card">
                        <h3>Settings</h3>
                        <label>
                            Number of line points (k):
                            <input
                                type="number"
                                min={2}
                                max={10}
                                value={numPoints}
                                onChange={(e) => setNumPoints(parseInt(e.target.value, 10) || 5)}
                            />
                        </label>
                    </div>

                    {result && (
                        <>
                            <div className="coefficients-card">
                                <h3>Hyperplane Coefficients</h3>
                                <div className="equation">
                                    <strong>w · x - b = 0</strong>
                                </div>
                                <div className="coefficient">
                                    <strong>w:</strong>
                                    <code>[{result.w.map(v => v.toFixed(5)).join(', ')}]</code>
                                </div>
                                <div className="coefficient">
                                    <strong>b:</strong> {result.b.toFixed(5)}
                                </div>
                            </div>

                            <div className="points-card">
                                <h3>5D Line Points (c*)</h3>
                                {result.c_star_5d.map((point, i) => (
                                    <div key={i} className="point-row">
                                        <strong>c{i + 1}*:</strong>
                                        <code>({point.map(v => v.toFixed(3)).join(', ')})</code>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </aside>

                <main className="main-content">
                    {error && <div className="error">{error}</div>}

                    <section className="editor-section">
                        <h2>2D MDS Plot - Draw Separation Line</h2>
                        {mdsData.length > 0 && (
                            <LineEditor2D
                                mdsData={mdsData}
                                initialC1={[2, -4]}
                                initialCk={[-4, 1]}
                                numPoints={numPoints}
                                onLineChange={handleLineChange}
                                width={650}
                                height={500}
                            />
                        )}
                        {loading && <div className="loading-overlay">Computing hyperplane...</div>}
                    </section>

                    {result && (
                        <>
                            <section className="matrix-section">
                                <h2>Transition Matrix T (2D → 5D)</h2>
                                <MatrixHeatmap
                                    matrix={result.T}
                                    title="T (2×5)"
                                    xLabels={['b₁', 'b₂', 'b₃', 'b₄', 'b₅']}
                                    yLabels={['x₁', 'x₂']}
                                    width={500}
                                    height={200}
                                />
                            </section>

                            <section className="validation-section">
                                <h2>Validation Table</h2>
                                <p>Score = w · x - b (Class 1 should have opposite sign from Classes 2 & 3)</p>
                                <ValidationTable
                                    data={result.validation_table}
                                    properlySeparated={result.properly_separated}
                                />
                            </section>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

import { useState, useEffect, useCallback } from 'react';
import Plot from 'react-plotly.js';

interface Point2D {
    id: number;
    class: number;
    x1: number;
    x2: number;
}

interface LineEditor2DProps {
    mdsData: Point2D[];
    initialC1?: [number, number];
    initialCk?: [number, number];
    numPoints?: number;
    onLineChange: (c1: [number, number], ck: [number, number]) => void;
    width?: number;
    height?: number;
}

const CLASS_COLORS: Record<number, string> = {
    1: '#FF6B6B',
    2: '#4ECDC4',
    3: '#45B7D1',
};

export default function LineEditor2D({
    mdsData,
    initialC1 = [2, -4],
    initialCk = [-4, 1],
    numPoints = 5,
    onLineChange,
    width = 600,
    height = 500,
}: LineEditor2DProps) {
    const [c1, setC1] = useState<[number, number]>(initialC1);
    const [ck, setCk] = useState<[number, number]>(initialCk);
    const [isDragging, setIsDragging] = useState<boolean>(false);

    // Generate intermediate line points
    const linePoints = [];
    for (let i = 0; i < numPoints; i++) {
        const t = numPoints === 1 ? 0 : i / (numPoints - 1);
        linePoints.push({
            x: c1[0] + t * (ck[0] - c1[0]),
            y: c1[1] + t * (ck[1] - c1[1]),
        });
    }

    const handleRelayout = useCallback((event: Plotly.PlotRelayoutEvent) => {
        const e = event as Record<string, number>;
        if (e['shapes[0].x0'] !== undefined || e['shapes[0].y0'] !== undefined) {
            const newC1: [number, number] = [
                e['shapes[0].x0'] ?? c1[0],
                e['shapes[0].y0'] ?? c1[1],
            ];
            setC1(newC1);
        }
        if (e['shapes[0].x1'] !== undefined || e['shapes[0].y1'] !== undefined) {
            const newCk: [number, number] = [
                e['shapes[0].x1'] ?? ck[0],
                e['shapes[0].y1'] ?? ck[1],
            ];
            setCk(newCk);
        }
    }, [c1, ck]);

    useEffect(() => {
        if (!isDragging) {
            onLineChange(c1, ck);
        }
    }, [c1, ck, isDragging, onLineChange]);

    // Create scatter traces for each class
    const scatterTraces: Plotly.Data[] = [1, 2, 3].map((cls) => {
        const classPoints = mdsData.filter((p) => p.class === cls);
        return {
            x: classPoints.map((p) => p.x1),
            y: classPoints.map((p) => p.x2),
            mode: 'markers' as const,
            type: 'scatter' as const,
            name: `Class ${cls}`,
            marker: {
                color: CLASS_COLORS[cls],
                size: 12,
                opacity: 0.8,
            },
            text: classPoints.map((p) => `ID: ${p.id}<br>Class: ${p.class}`),
            hoverinfo: 'text' as const,
        };
    });

    // Line points trace
    const lineTrace: Plotly.Data = {
        x: linePoints.map((p) => p.x),
        y: linePoints.map((p) => p.y),
        mode: 'markers+lines' as const,
        type: 'scatter' as const,
        name: 'Separation Line',
        marker: {
            color: '#9B59B6',
            size: 10,
            symbol: 'diamond',
        },
        line: {
            color: '#9B59B6',
            width: 2,
            dash: 'dash',
        },
    };

    const layout: Partial<Plotly.Layout> = {
        title: {
            text: '2D MDS Projection - Draw Separation Line',
            font: { size: 16 },
        },
        xaxis: {
            title: 'X₁',
            range: [-5, 5],
            gridcolor: '#E1E1E1',
        },
        yaxis: {
            title: 'X₂',
            range: [-5, 5],
            gridcolor: '#E1E1E1',
            scaleanchor: 'x',
        },
        width,
        height,
        showlegend: true,
        legend: { x: 1.02, y: 1 },
        paper_bgcolor: 'rgba(255,255,255,0.95)',
        plot_bgcolor: 'rgba(250,250,250,0.9)',
        shapes: [
            {
                type: 'line',
                x0: c1[0],
                y0: c1[1],
                x1: ck[0],
                y1: ck[1],
                line: {
                    color: '#9B59B6',
                    width: 3,
                },
                editable: true,
            },
        ],
        dragmode: 'pan' as const,
    };

    return (
        <div className="line-editor-2d">
            <Plot
                data={[...scatterTraces, lineTrace]}
                layout={layout}
                config={{
                    responsive: true,
                    editable: true,
                }}
                onRelayout={handleRelayout}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
            />

            <div className="line-controls">
                <div className="endpoint">
                    <label>C₁ (Start):</label>
                    <input
                        type="number"
                        step="0.5"
                        value={c1[0]}
                        onChange={(e) => setC1([parseFloat(e.target.value), c1[1]])}
                    />
                    <input
                        type="number"
                        step="0.5"
                        value={c1[1]}
                        onChange={(e) => setC1([c1[0], parseFloat(e.target.value)])}
                    />
                </div>
                <div className="endpoint">
                    <label>Cₖ (End):</label>
                    <input
                        type="number"
                        step="0.5"
                        value={ck[0]}
                        onChange={(e) => setCk([parseFloat(e.target.value), ck[1]])}
                    />
                    <input
                        type="number"
                        step="0.5"
                        value={ck[1]}
                        onChange={(e) => setCk([ck[0], parseFloat(e.target.value)])}
                    />
                </div>
                <button onClick={() => onLineChange(c1, ck)}>Compute Hyperplane</button>
            </div>
        </div>
    );
}

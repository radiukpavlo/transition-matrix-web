import Plot from 'react-plotly.js';

interface Point {
    id: number;
    class: number;
    x: number;
    y: number;
    is_basis?: boolean;
}

interface ScatterPlotProps {
    data: Point[];
    title: string;
    xLabel?: string;
    yLabel?: string;
    showBasisMarkers?: boolean;
    onPointClick?: (point: Point) => void;
    width?: number;
    height?: number;
}

const CLASS_COLORS: Record<number, string> = {
    1: '#FF6B6B',
    2: '#4ECDC4',
    3: '#45B7D1',
};

export default function ScatterPlot({
    data,
    title,
    xLabel = 'X',
    yLabel = 'Y',
    showBasisMarkers = true,
    onPointClick,
    width = 500,
    height = 450,
}: ScatterPlotProps) {
    const classes = [1, 2, 3];

    const traces: Plotly.Data[] = [];

    classes.forEach((cls) => {
        const classPoints = data.filter((p) => p.class === cls);
        const regularPoints = classPoints.filter((p) => !p.is_basis);
        const basisPoints = classPoints.filter((p) => p.is_basis);

        if (regularPoints.length > 0) {
            traces.push({
                x: regularPoints.map((p) => p.x),
                y: regularPoints.map((p) => p.y),
                mode: 'markers' as const,
                type: 'scatter' as const,
                name: `Class ${cls}`,
                marker: {
                    color: CLASS_COLORS[cls],
                    size: 12,
                    opacity: 0.8,
                },
                text: regularPoints.map((p) => `ID: ${p.id}<br>Class: ${p.class}`),
                hoverinfo: 'text' as const,
                customdata: regularPoints as unknown as Plotly.Datum[],
            });
        }

        if (showBasisMarkers && basisPoints.length > 0) {
            traces.push({
                x: basisPoints.map((p) => p.x),
                y: basisPoints.map((p) => p.y),
                mode: 'markers' as const,
                type: 'scatter' as const,
                name: `Class ${cls} (Basis)`,
                marker: {
                    color: CLASS_COLORS[cls],
                    size: 16,
                    symbol: 'cross',
                    line: { width: 2, color: '#000' },
                },
                text: basisPoints.map((p) => `ID: ${p.id}<br>Class: ${p.class}<br>(Basis)`),
                hoverinfo: 'text' as const,
                customdata: basisPoints as unknown as Plotly.Datum[],
            });
        }
    });

    const layout: Partial<Plotly.Layout> = {
        title: {
            text: title,
            font: { size: 16, color: '#333' },
        },
        xaxis: {
            title: xLabel,
            gridcolor: '#E1E1E1',
            zerolinecolor: '#999',
        },
        yaxis: {
            title: yLabel,
            gridcolor: '#E1E1E1',
            zerolinecolor: '#999',
        },
        paper_bgcolor: 'rgba(255,255,255,0.95)',
        plot_bgcolor: 'rgba(250,250,250,0.9)',
        showlegend: true,
        legend: {
            x: 1.02,
            y: 1,
            bgcolor: 'rgba(255,255,255,0.8)',
        },
        margin: { l: 60, r: 120, t: 50, b: 50 },
        hovermode: 'closest' as const,
        width,
        height,
    };

    return (
        <Plot
            data={traces}
            layout={layout}
            config={{ responsive: true, displayModeBar: true }}
            onClick={(event: Plotly.PlotMouseEvent) => {
                if (onPointClick && event.points[0]?.customdata) {
                    onPointClick(event.points[0].customdata as unknown as Point);
                }
            }}
        />
    );
}

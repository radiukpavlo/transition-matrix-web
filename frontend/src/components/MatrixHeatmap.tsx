import Plot from 'react-plotly.js';

interface MatrixHeatmapProps {
    matrix: number[][];
    title: string;
    xLabels?: string[];
    yLabels?: string[];
    width?: number;
    height?: number;
}

export default function MatrixHeatmap({
    matrix,
    title,
    xLabels,
    yLabels,
    width = 450,
    height = 350,
}: MatrixHeatmapProps) {
    const rows = matrix.length;
    const cols = matrix[0]?.length || 0;

    const defaultXLabels = xLabels || Array.from({ length: cols }, (_, i) => `Col ${i + 1}`);
    const defaultYLabels = yLabels || Array.from({ length: rows }, (_, i) => `Row ${i + 1}`);

    const annotations: Partial<Plotly.Annotations>[] = [];
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const value = matrix[i][j];
            annotations.push({
                x: defaultXLabels[j],
                y: defaultYLabels[i],
                text: value.toFixed(4),
                font: {
                    color: Math.abs(value) > 0.5 ? 'white' : 'black',
                    size: 10,
                },
                showarrow: false,
            });
        }
    }

    const data: Plotly.Data[] = [
        {
            z: matrix,
            x: defaultXLabels,
            y: defaultYLabels,
            type: 'heatmap' as const,
            colorscale: [
                [0, '#3B4CC0'],
                [0.25, '#6788EE'],
                [0.5, '#FFFFFF'],
                [0.75, '#F59B76'],
                [1, '#B40426'],
            ],
            zmid: 0,
            showscale: true,
            colorbar: {
                title: 'Value',
                titleside: 'right',
            },
        },
    ];

    const layout: Partial<Plotly.Layout> = {
        title: {
            text: title,
            font: { size: 14, color: '#333' },
        },
        xaxis: {
            title: 'Target Dimension',
            tickangle: 0,
        },
        yaxis: {
            title: 'Source Dimension',
            autorange: 'reversed',
        },
        annotations: annotations as Plotly.Annotations[],
        width,
        height,
        margin: { l: 80, r: 80, t: 50, b: 50 },
        paper_bgcolor: 'rgba(255,255,255,0.95)',
    };

    return (
        <Plot
            data={data}
            layout={layout}
            config={{ responsive: true }}
        />
    );
}

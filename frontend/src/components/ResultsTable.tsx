import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

interface TableRow {
    id: number;
    class: number;
    mm: { m1: number; m2: number; m3: number; m4: number };
    predicted: { p1: number; p2: number; p3: number; p4: number };
    diff: number;
}

interface ResultsTableProps {
    data: TableRow[];
    basisIds?: number[];
}

export default function ResultsTable({ data, basisIds = [] }: ResultsTableProps) {
    const columnDefs: ColDef[] = [
        {
            field: 'id',
            headerName: 'ID',
            width: 60,
            cellStyle: (params) =>
                basisIds.includes(params.value)
                    ? { backgroundColor: '#FFF3CD', fontWeight: 'bold' }
                    : {},
        },
        { field: 'class', headerName: 'Class', width: 70 },
        {
            field: 'mm.m1',
            headerName: 'MM₁',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'mm.m2',
            headerName: 'MM₂',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'mm.m3',
            headerName: 'MM₃',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'mm.m4',
            headerName: 'MM₄',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'predicted.p1',
            headerName: 'Pred₁',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'predicted.p2',
            headerName: 'Pred₂',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'predicted.p3',
            headerName: 'Pred₃',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'predicted.p4',
            headerName: 'Pred₄',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'diff',
            headerName: 'Diff',
            width: 90,
            valueFormatter: (p) => p.value?.toFixed(4),
            cellStyle: (params) => ({
                backgroundColor: params.value < 0.01 ? '#D4EDDA' :
                    params.value < 0.1 ? '#FFF3CD' : '#F8D7DA',
            }),
        },
    ];

    return (
        <div style={{ height: 400, width: '100%' }}>
            <AgGridReact
                rowData={data}
                columnDefs={columnDefs}
                defaultColDef={{
                    sortable: true,
                    filter: true,
                    resizable: true,
                }}
                animateRows={true}
                rowSelection="single"
                theme="legacy"
            />
        </div>
    );
}

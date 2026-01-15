import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

interface ValidationRow {
    id: number;
    class: number;
    b1: number;
    b2: number;
    b3: number;
    b4: number;
    b5: number;
    score: number;
    sign: string;
}

interface ValidationTableProps {
    data: ValidationRow[];
    properlySeparated: boolean;
}

export default function ValidationTable({ data, properlySeparated }: ValidationTableProps) {
    // Determine expected signs per class
    const class1Sign = data.find((r) => r.class === 1)?.sign || '+';

    const columnDefs: ColDef[] = [
        {
            field: 'id',
            headerName: 'ID',
            width: 60,
        },
        {
            field: 'class',
            headerName: 'Class',
            width: 70,
            cellStyle: (params) => ({
                backgroundColor: params.value === 1 ? '#FFECEC' :
                    params.value === 2 ? '#ECFFEF' : '#ECF4FF',
            }),
        },
        { field: 'b1', headerName: 'b₁', width: 80, valueFormatter: (p) => p.value?.toFixed(3) },
        { field: 'b2', headerName: 'b₂', width: 80, valueFormatter: (p) => p.value?.toFixed(3) },
        { field: 'b3', headerName: 'b₃', width: 80, valueFormatter: (p) => p.value?.toFixed(3) },
        { field: 'b4', headerName: 'b₄', width: 80, valueFormatter: (p) => p.value?.toFixed(3) },
        { field: 'b5', headerName: 'b₅', width: 80, valueFormatter: (p) => p.value?.toFixed(3) },
        {
            field: 'score',
            headerName: 'Score (w·x - b)',
            width: 120,
            valueFormatter: (p) => p.value?.toFixed(4),
        },
        {
            field: 'sign',
            headerName: 'Sign',
            width: 70,
            cellStyle: (params) => {
                const row = params.data as ValidationRow;
                const expectedSign = row.class === 1 ? class1Sign : (class1Sign === '+' ? '-' : '+');
                const isCorrect = params.value === expectedSign;
                return {
                    backgroundColor: isCorrect ? '#D4EDDA' : '#F8D7DA',
                    fontWeight: 'bold',
                    textAlign: 'center',
                };
            },
        },
    ];

    return (
        <div>
            <div
                className={`separation-status ${properlySeparated ? 'success' : 'error'}`}
                style={{
                    padding: '10px',
                    marginBottom: '10px',
                    borderRadius: '4px',
                    backgroundColor: properlySeparated ? '#D4EDDA' : '#F8D7DA',
                    color: properlySeparated ? '#155724' : '#721C24',
                    fontWeight: 'bold',
                }}
            >
                {properlySeparated
                    ? '✓ Classes properly separated! Class 1 has opposite sign from Classes 2 & 3.'
                    : '✗ Classes not properly separated. Adjust the line position.'}
            </div>

            <div style={{ height: 500, width: '100%' }}>
                <AgGridReact
                    rowData={data}
                    columnDefs={columnDefs}
                    defaultColDef={{
                        sortable: true,
                        filter: true,
                        resizable: true,
                    }}
                    animateRows={true}
                    theme="legacy"
                />
            </div>
        </div>
    );
}

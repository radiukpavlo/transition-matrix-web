import { useState } from 'react';

interface BasisSelectorProps {
    selectedIds: number[];
    onChange: (ids: number[]) => void;
}

const PRESETS = {
    'basis3': { label: '3 Vectors (3, 8, 13)', ids: [3, 8, 13] },
    'basis9': { label: '9 Vectors (1,3,5,6,8,10,11,13,15)', ids: [1, 3, 5, 6, 8, 10, 11, 13, 15] },
};

export default function BasisSelector({ selectedIds, onChange }: BasisSelectorProps) {
    const [mode, setMode] = useState<'preset' | 'custom'>('preset');
    const [customInput, setCustomInput] = useState('');

    const handlePresetChange = (preset: keyof typeof PRESETS) => {
        onChange(PRESETS[preset].ids);
    };

    const handleCustomSubmit = () => {
        const ids = customInput
            .split(',')
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => !isNaN(n) && n >= 1 && n <= 15);

        if (ids.length > 0) {
            onChange(ids);
        }
    };

    return (
        <div className="basis-selector">
            <h3>Select Basis Vectors</h3>

            <div className="selector-modes">
                <label>
                    <input
                        type="radio"
                        checked={mode === 'preset'}
                        onChange={() => setMode('preset')}
                    />
                    Presets
                </label>
                <label>
                    <input
                        type="radio"
                        checked={mode === 'custom'}
                        onChange={() => setMode('custom')}
                    />
                    Custom
                </label>
            </div>

            {mode === 'preset' ? (
                <div className="presets">
                    {Object.entries(PRESETS).map(([key, { label, ids }]) => (
                        <button
                            key={key}
                            className={`preset-btn ${JSON.stringify(selectedIds) === JSON.stringify(ids) ? 'active' : ''}`}
                            onClick={() => handlePresetChange(key as keyof typeof PRESETS)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="custom-input">
                    <input
                        type="text"
                        placeholder="Enter IDs (e.g., 1, 5, 10)"
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                    />
                    <button onClick={handleCustomSubmit}>Apply</button>
                </div>
            )}

            <div className="selected-ids">
                <strong>Selected:</strong> {selectedIds.join(', ')}
            </div>
        </div>
    );
}

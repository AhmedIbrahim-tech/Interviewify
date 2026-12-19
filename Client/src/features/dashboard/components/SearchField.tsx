import { Search } from 'lucide-react';

export function SearchField({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
    return (
        <div className="input-wrap toolbar__search">
            <Search size={18} aria-hidden />
            <input type="search" className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} />
        </div>
    );
}

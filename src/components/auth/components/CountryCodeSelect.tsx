import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ALL_COUNTRIES } from '@/data/countries';

interface CountryCodeSelectProps {
    value: string;
    onChange: (code: string) => void;
    disabled?: boolean;
}

export const CountryCodeSelect = ({ value, onChange, disabled }: CountryCodeSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [position, setPosition] = useState({ top: 0, left: 0, width: 0, placement: 'bottom' as 'top' | 'bottom' });

    const containerRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selected = ALL_COUNTRIES.find(c => c.code === value) || ALL_COUNTRIES[0];

    const filteredCountries = useMemo(() => {
        if (!search.trim()) return ALL_COUNTRIES;
        const q = search.toLowerCase();
        return ALL_COUNTRIES.filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.code.includes(q)
        );
    }, [search]);

    // Асинхронный флаг через flagcdn (lazy loading + fallback)
    const FlagIcon = ({ iso }: { iso: string }) => {
        const [hasError, setHasError] = useState(false);
        const isoLower = iso.toLowerCase();

        if (hasError) {
            return (
                <div className="w-5 h-5 rounded-sm bg-zinc-700 flex items-center justify-center text-zinc-400 flex-shrink-0">
                    <Globe size={14} />
                </div>
            );
        }

        return (
            <div className="w-5 h-5 rounded-sm overflow-hidden flex-shrink-0 bg-zinc-700">
                <img
                    src={`https://flagcdn.com/w20/${isoLower}.png`}
                    srcSet={`https://flagcdn.com/w40/${isoLower}.png 2x`}
                    alt={iso}
                    loading="lazy"
                    className="w-full h-full object-cover"
                    onError={() => setHasError(true)}
                />
            </div>
        );
    };

    useEffect(() => {
        if (isOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const dropdownHeight = 260;
            const spaceBelow = viewportHeight - rect.bottom;
            const spaceAbove = rect.top;

            const placement = spaceBelow >= dropdownHeight || spaceBelow > spaceAbove ? 'bottom' : 'top';

            setPosition({
                top: placement === 'bottom' ? rect.bottom + 6 : rect.top - dropdownHeight - 6,
                left: rect.left,
                width: rect.width,
                placement,
            });

            setTimeout(() => searchInputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                !containerRef.current?.contains(target) &&
                !dropdownRef.current?.contains(target)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative w-28" ref={containerRef}>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`w-full h-12 bg-zinc-800 border border-zinc-700 rounded-lg px-3 flex items-center justify-between text-white transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-zinc-600'
                    }`}
                disabled={disabled}
            >
                <div className="flex items-center gap-2 truncate">
                    <FlagIcon iso={selected.iso} />
                    <span className="truncate">{selected.code}</span>
                </div>
                <ChevronDown
                    size={16}
                    className={`text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        ref={dropdownRef}
                        initial={{ opacity: 0, y: position.placement === 'bottom' ? -5 : 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: position.placement === 'bottom' ? -5 : 5 }}
                        transition={{ duration: 0.15 }}
                        className="fixed min-w-64 bg-zinc-800 border border-zinc-700 rounded-lg shadow-2xl z-[100]"
                        style={{
                            top: position.top,
                            left: position.left,
                            width: position.width,
                        }}
                    >
                        {/* Поисковая строка */}
                        <div className="min-w-64 px-2 pt-2 pb-1 border-b border-zinc-700/50">
                            <div className="relative">
                                <Search className="absolute left-2.5 top-2.5 text-zinc-500" size={14} />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Поиск страны..."
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-md pl-8 pr-3 py-1.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-blue-600 transition-colors"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        </div>

                        {/* Список стран */}
                        <div className="max-h-48 min-w-64 overflow-y-auto py-1 custom-scrollbar">
                            {filteredCountries.length === 0 ? (
                                <div className="px-3 py-2 text-sm text-zinc-500 text-center">Ничего не найдено</div>
                            ) : (
                                filteredCountries.map((item) => (
                                    <button
                                        key={item.iso}
                                        type="button"
                                        onClick={() => {
                                            onChange(item.code);
                                            setSearch('');
                                            setIsOpen(false);
                                        }}
                                        className={`w-full px-3 py-2 text-left flex items-center gap-3 text-white hover:bg-zinc-700 transition-colors whitespace-nowrap ${item.code === value ? 'bg-blue-600/20 text-blue-400' : ''
                                            }`}
                                    >
                                        {/* Флаг */}
                                        <FlagIcon iso={item.iso} />
                                        {/* Код */}
                                        <span className="font-medium text-sm w-8">{item.code}</span>
                                        {/* Название */}
                                        <span className="text-zinc-300 text-sm min-w-0 truncate">{item.name}</span>
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
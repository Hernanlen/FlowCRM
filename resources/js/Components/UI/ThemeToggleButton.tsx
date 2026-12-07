import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const THEME_STORAGE_KEY = 'flowcrm-theme';
const THEME_EVENT = 'flowcrm-theme-change';

function getCurrentTheme(): 'light' | 'dark' {
    if (typeof document === 'undefined') {
        return 'light';
    }
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

interface ThemeToggleButtonProps {
    compact?: boolean;
}

export default function ThemeToggleButton({ compact = false }: ThemeToggleButtonProps) {
    const [theme, setTheme] = useState<'light' | 'dark'>(getCurrentTheme);

    useEffect(() => {
        const syncTheme = () => setTheme(getCurrentTheme());

        window.addEventListener(THEME_EVENT, syncTheme);
        window.addEventListener('storage', syncTheme);

        return () => {
            window.removeEventListener(THEME_EVENT, syncTheme);
            window.removeEventListener('storage', syncTheme);
        };
    }, []);

    const toggleTheme = () => {
        const nextTheme: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.classList.toggle('dark', nextTheme === 'dark');

        try {
            localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch {
            // Ignora errores de almacenamiento restringido
        }

        setTheme(nextTheme);
        window.dispatchEvent(new Event(THEME_EVENT));
    };

    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="clay-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
        >
            {isDark ? (
                <>
                    <Sun className="h-3.5 w-3.5 text-ochre-400" />
                    {!compact && <span>Modo claro</span>}
                </>
            ) : (
                <>
                    <Moon className="h-3.5 w-3.5 text-terracotta-500" />
                    {!compact && <span>Modo oscuro</span>}
                </>
            )}
        </button>
    );
}

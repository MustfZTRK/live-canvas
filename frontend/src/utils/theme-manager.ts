// Advanced Theme Manager
export type Theme = 'dark' | 'light' | 'auto';

export class ThemeManager {
    private currentTheme: Theme = 'dark';
    private listeners: Set<(theme: Theme) => void> = new Set();

    constructor() {
        this.loadTheme();
        this.setupMediaQuery();
    }

    private loadTheme(): void {
        const saved = localStorage.getItem('liveCanvasTheme') as Theme;
        if (saved) {
            this.currentTheme = saved;
        } else {
            this.currentTheme = this.getSystemTheme();
        }
        this.applyTheme();
    }

    private getSystemTheme(): Theme {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    private setupMediaQuery(): void {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', () => {
            if (this.currentTheme === 'auto') {
                this.applyTheme();
            }
        });
    }

    private applyTheme(): void {
        const theme = this.currentTheme === 'auto' ? this.getSystemTheme() : this.currentTheme;
        
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }

        this.notifyListeners();
    }

    setTheme(theme: Theme): void {
        this.currentTheme = theme;
        localStorage.setItem('liveCanvasTheme', theme);
        this.applyTheme();
    }

    getTheme(): Theme {
        return this.currentTheme;
    }

    getActiveTheme(): 'dark' | 'light' {
        return (this.currentTheme === 'auto' ? this.getSystemTheme() : this.currentTheme) as 'dark' | 'light';
    }

    toggle(): void {
        const active = this.getActiveTheme();
        this.setTheme(active === 'dark' ? 'light' : 'dark');
    }

    onChange(callback: (theme: Theme) => void): () => void {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    private notifyListeners(): void {
        this.listeners.forEach(callback => callback(this.currentTheme));
    }
}

export const themeManager = new ThemeManager();

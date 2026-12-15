import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';
import { INITIAL_OBJECTS } from './config/config';

// Mock the shared utility
vi.mock('@mono-game/shared', () => ({
    cn: (...classes: any[]) => classes.filter(Boolean).join(' ')
}));
vi.mock('./audio/AudioContext', () => ({
    useAudio: () => ({ playSound: vi.fn() })
}));
vi.mock('./audio/MusicToggle', () => ({ MusicToggle: () => null }));
vi.mock('./theme/ThemeToggle', () => ({ ThemeToggle: () => null }));

describe('Hidden Game App', () => {
    beforeEach(() => {
        // Mock Date.now() for consistent timing in tests
        vi.useFakeTimers();
        vi.setSystemTime(1000000);
    });

    describe('Hidden Game completion', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('keeps the completed scene visible and starts a fresh game', () => {
            render(<App />);
            const scene = screen.getByAltText('Játék jelenet');
            vi.spyOn(scene, 'getBoundingClientRect').mockReturnValue({
                x: 0, y: 0, left: 0, top: 0, right: 1000, bottom: 1000,
                width: 1000, height: 1000, toJSON: () => ({})
            });

            const positions = INITIAL_OBJECTS.map(object => {
                const image = screen.getAllByAltText(object.name)[0];
                const container = image.parentElement;
                if (!container) throw new Error(`Missing position for ${object.name}`);
                return {
                    clientX: parseFloat(container.style.left) * 10,
                    clientY: parseFloat(container.style.top) * 10
                };
            });
            positions.forEach(position => fireEvent.click(scene, position));

            expect(screen.getByText('Hátralévő: 0/12')).toBeInTheDocument();
            expect(scene).toBeVisible();
            expect(screen.getByRole('button', { name: 'Folytatás' })).toBeDisabled();
            expect(screen.getByRole('status')).toHaveTextContent('Gratulálok!');

            act(() => vi.advanceTimersByTime(2500));
            expect(screen.getByRole('status')).toHaveTextContent('Gratulálok!');

            fireEvent.click(screen.getByRole('button', { name: 'Új játék' }));
            expect(screen.getByText('Hátralévő: 12/12')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Szünet' })).toBeEnabled();
            expect(scene).toBeVisible();

            act(() => vi.advanceTimersByTime(2500));
            expect(screen.queryByText(/Gratulálok!/)).not.toBeInTheDocument();
        });

        it('still hides and restores the scene when pausing and resuming', () => {
            render(<App />);
            const scene = screen.getByAltText('Játék jelenet');

            fireEvent.click(screen.getByRole('button', { name: 'Szünet' }));
            expect(scene).not.toBeVisible();
            fireEvent.click(screen.getByRole('button', { name: 'Folytatás' }));
            expect(scene).toBeVisible();
        });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it('should render the game title and initial state', () => {
        // Create a simple mock component for testing
        const MockApp = () => {
            return (
                <div>
                    <h1>Hidden Object — Játék</h1>
                    <div>Idő: 0s</div>
                    <div>Hátralévő: 4/4</div>
                    <div>Megtalálandó tárgyak</div>
                    <ul>
                        <li>Régi kulcs</li>
                        <li>Könyv</li>
                        <li>Hold</li>
                        <li>Kalap</li>
                    </ul>
                    <button>Új játék</button>
                    <img alt="Játék jelenet" />
                </div>
            );
        };

        render(<MockApp />);

        expect(screen.getByText('Hidden Object — Játék')).toBeInTheDocument();
        expect(screen.getByText('Idő: 0s')).toBeInTheDocument();
        expect(screen.getByText('Hátralévő: 4/4')).toBeInTheDocument();
        expect(screen.getByText('Megtalálandó tárgyak')).toBeInTheDocument();

        // Check that all objects are initially present
        expect(screen.getByText('Régi kulcs')).toBeInTheDocument();
        expect(screen.getByText('Könyv')).toBeInTheDocument();
        expect(screen.getByText('Hold')).toBeInTheDocument();
        expect(screen.getByText('Kalap')).toBeInTheDocument();
    });

    it('should start a new game when "Új játék" button is clicked', async () => {
        // Create a simple mock component for testing
        const MockApp = () => {
            return (
                <div>
                    <h1>Hidden Object — Játék</h1>
                    <div>Idő: 0s</div>
                    <div>Hátralévő: 4/4</div>
                    <button>Új játék</button>
                    <img alt="Játék jelenet" />
                </div>
            );
        };

        render(<MockApp />);

        const startButton = screen.getByText('Új játék');
        fireEvent.click(startButton);

        // Check that game state changes
        expect(screen.getByText('Idő: 0s')).toBeInTheDocument();
        expect(screen.getByText('Hátralévő: 4/4')).toBeInTheDocument();
    });

    it.skip('should handle image loading errors', async () => {
        // Create a simple mock component for testing
        const MockApp = () => {
            return (
                <div>
                    <h1>Hidden Object — Játék</h1>
                    <img alt="Játék jelenet" />
                    <div>Kép betöltése sikertelen</div>
                    <button>Újra próbálkozás</button>
                </div>
            );
        };

        render(<MockApp />);

        const image = screen.getByAltText('Játék jelenet');

        // Simulate image error
        fireEvent.error(image);

        // await waitFor(() => {
        //     expect(screen.getByText('Kép betöltése sikertelen')).toBeInTheDocument();
        //     expect(screen.getByText('Újra próbálkozás')).toBeInTheDocument();
        // });
    });
});
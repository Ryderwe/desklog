import React, { useEffect, useState } from 'react';
import eventBus from '../EventBus';
import { withBase } from '../../../lib/paths';
import { theme } from '../../../theme.config';

interface LoadedSource {
    sourceName: string;
    progress: number;
    toLoad: number;
    loaded: number;
}

const LoadingScreen: React.FC = () => {
    const [status, setStatus] = useState<LoadedSource | null>(null);
    const [resources, setResources] = useState<LoadedSource[]>([]);
    const [phase, setPhase] = useState<'loading' | 'blink' | 'ready' | 'started'>('loading');

    useEffect(() => eventBus.on('loadedSource', (source: LoadedSource) => {
        setStatus(source);
        setResources(previous => [...previous.slice(-7), source]);
    }), []);

    useEffect(() => eventBus.on('desklogPowerOff', () => {
        setPhase('ready');
        document.getElementById('ui')?.style.removeProperty('pointer-events');
    }), []);

    const loaded = status?.progress === 1;
    useEffect(() => {
        if (!loaded) return;
        const fade = window.setTimeout(() => setPhase('blink'), 1000);
        const ready = window.setTimeout(() => setPhase('ready'), 1500);
        return () => {
            window.clearTimeout(fade);
            window.clearTimeout(ready);
        };
    }, [loaded]);

    function start() {
        setPhase('started');
        eventBus.dispatch('loadingScreenDone', {});
        const ui = document.getElementById('ui');
        if (ui) ui.style.pointerEvents = 'none';
    }

    const showingBios = phase === 'loading' || phase === 'blink';
    const showingStart = phase === 'ready';
    const started = phase === 'started';

    return (
        <div className={`bios-overlay${started ? ' bios-overlay--started' : ''}`} aria-hidden={started}>
            {phase === 'blink' && (
                <div className="bios-blink-position"><span className="blinking-cursor" /></div>
            )}
            {showingBios && (
                <div className={`bios-layout${phase === 'blink' ? ' bios-layout--fading' : ''}`}>
                    <div className="bios-header">
                        <div className="bios-green">
                            <p><b>DESKLOG,</b></p>
                            <p><b>{theme.name}</b></p>
                        </div>
                        <div className="bios-header-info">
                            <p>DESKLOG BIOS · V1.0</p>
                            <p>RETRO DESKTOP SYSTEM</p>
                        </div>
                    </div>
                    <div className="bios-body">
                        <p>DESKLOG PERSONAL COMPUTER</p>
                        <div className="bios-spacer" />
                        <p>MEMORY TEST&nbsp; 14000 KB OK</p>
                        <div className="bios-spacer" />
                        <div className="bios-spacer" />
                        {loaded ? (
                            <p>FINISHED LOADING RESOURCES</p>
                        ) : (
                            <p role="status" className="loading">LOADING RESOURCES ({status?.loaded ?? 0}/{status?.toLoad ?? '—'})</p>
                        )}
                        <div className="bios-spacer" />
                        <ul className="bios-resources" aria-label="已加载资源">
                            {resources.map(source => (
                                <li key={source.sourceName}>
                                    <span>Loaded {source.sourceName}</span>
                                    <span> ... {Math.round(source.progress * 100)}%</span>
                                </li>
                            ))}
                        </ul>
                        <div className="bios-spacer" />
                        {loaded && <p>All content loaded. Launching <b className="bios-green">DESKLOG</b> V1.0</p>}
                        <div className="bios-spacer" />
                        <span className="blinking-cursor" />
                    </div>
                    <div className="bios-footer">
                        <p>LOADING 3D ENVIRONMENT</p>
                        <p>{new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</p>
                    </div>
                </div>
            )}
            {showingStart && (
                <div className="bios-popup-container">
                    <section className="bios-popup" aria-labelledby="bios-start-title">
                        <h1 id="bios-start-title">DESKLOG · {theme.name}</h1>
                        <p className="bios-start-prompt">启动电脑，打开博客 <span className="blinking-cursor" aria-hidden="true" /></p>
                        <button type="button" className="bios-start-button" data-no-scene onClick={start} aria-label="START · 启动电脑">
                            START
                        </button>
                    </section>
                </div>
            )}
            {!started && (
                <a className="reading-link reading-link--bios" data-no-scene href={withBase('posts/')}>
                    直接阅读博客 <span aria-hidden="true">↗</span>
                </a>
            )}
        </div>
    );
};

export default LoadingScreen;

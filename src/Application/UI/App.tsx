import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import LoadingScreen from './components/LoadingScreen';
import HelpPrompt from './components/HelpPrompt';
import InterfaceUI from './components/InterfaceUI';
import eventBus from './EventBus';
import { withBase } from '../../lib/paths';
import './style.css';

const App = () => {
    const [loading, setLoading] = useState(true);
    const [monitorActive, setMonitorActive] = useState(false);

    useEffect(() => {
        const stopLoading = eventBus.on('loadingScreenDone', () => setLoading(false));
        const enterMonitor = eventBus.on('enterMonitor', () => setMonitorActive(true));
        const leaveMonitor = eventBus.on('leftMonitor', () => setMonitorActive(false));
        const powerOff = eventBus.on('desklogPowerOff', () => {
            setLoading(true);
            setMonitorActive(false);
        });
        return () => {
            stopLoading();
            enterMonitor();
            leaveMonitor();
            powerOff();
        };
    }, []);

    return (
        <div id="ui-app">
            {!loading && <HelpPrompt />}
            <LoadingScreen />
            {!loading && !monitorActive && (
                <a className="reading-link scene-reading-link" data-no-scene href={withBase('posts/')}>
                    直接阅读博客 <span aria-hidden="true">↗</span>
                </a>
            )}
        </div>
    );
};

const createUI = () => {
    ReactDOM.render(<App />, document.getElementById('ui'));
};

const createVolumeUI = () => {
    ReactDOM.render(<InterfaceUI />, document.getElementById('ui-interactive'));
};

export { createUI, createVolumeUI };

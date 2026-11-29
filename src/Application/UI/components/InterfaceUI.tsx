import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import UIEventBus from '../EventBus';
import InfoOverlay from './InfoOverlay';

const InterfaceUI: React.FC = () => {
    const [initLoad, setInitLoad] = useState(true);
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(true);
    const [muted, setMuted] = useState(false);

    useEffect(() => {
        const stopLoading = UIEventBus.on('loadingScreenDone', () => setLoading(false));
        const enterMonitor = UIEventBus.on('enterMonitor', () => {
            setVisible(false);
            setInitLoad(false);
        });
        const leaveMonitor = UIEventBus.on('leftMonitor', () => setVisible(true));
        const syncMute = UIEventBus.on('muteToggle', setMuted);
        const powerOff = UIEventBus.on('desklogPowerOff', () => {
            setLoading(true);
            setVisible(false);
            setInitLoad(true);
        });

        return () => {
            stopLoading();
            enterMonitor();
            leaveMonitor();
            syncMute();
            powerOff();
        };
    }, []);

    useEffect(() => {
        if (loading || !initLoad) return;

        function showControls(event: MouseEvent) {
            if (event.target instanceof Element && event.target.closest('[data-no-scene]')) return;
            setVisible(true);
            setInitLoad(false);
        }

        document.addEventListener('mousedown', showControls);
        return () => document.removeEventListener('mousedown', showControls);
    }, [loading, initLoad]);

    if (loading) return null;

    return (
        <motion.div
            initial="hide"
            variants={variants}
            animate={visible ? 'visible' : 'hide'}
            className="interface-wrapper"
            style={{ pointerEvents: visible ? 'auto' : 'none' }}
            aria-hidden={!visible}
            data-no-scene
        >
            <InfoOverlay visible={visible} muted={muted} />
        </motion.div>
    );
};

const variants = {
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.5, delay: 0.3, ease: 'easeOut' },
    },
    hide: {
        x: -32,
        opacity: 0,
        transition: { duration: 0.3, ease: 'easeOut' },
    },
};

export default InterfaceUI;

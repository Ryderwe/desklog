import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import UIEventBus from '../EventBus';

const HelpPrompt: React.FC = () => {
    const [helpText, setHelpText] = useState('');
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const message = window.matchMedia('(pointer: coarse)').matches
            ? '轻触桌面靠近，轻触显示器打开博客'
            : '点击桌面靠近，移到显示器上打开博客';
        let timeout: number;
        let index = 0;
        function typeNext() {
            UIEventBus.dispatch('typingEffect', {});
            index += 1;
            setHelpText(message.slice(0, index));
            if (index < message.length) timeout = window.setTimeout(typeNext, 50 + Math.random() * 120);
        }
        function dismiss() {
            window.clearTimeout(timeout);
            setVisible(false);
        }

        timeout = window.setTimeout(typeNext, 500);
        document.addEventListener('mousedown', dismiss);
        const unsubscribe = UIEventBus.on('enterMonitor', dismiss);
        return () => {
            window.clearTimeout(timeout);
            document.removeEventListener('mousedown', dismiss);
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!visible) UIEventBus.dispatch('typingEffect', {});
    }, [visible]);

    if (!helpText) return null;

    return (
        <motion.div
            variants={variants}
            animate={visible ? 'visible' : 'hide'}
            className="scene-help"
            aria-hidden="true"
        >
            <p>{helpText}</p>
            <span className="blinking-cursor" />
        </motion.div>
    );
};

const variants = {
    visible: { opacity: 1 },
    hide: {
        y: 12,
        opacity: 0,
        transition: { duration: 0.5, ease: 'easeOut' },
    },
};

export default HelpPrompt;

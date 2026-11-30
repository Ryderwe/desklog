import React, { useState } from 'react';
import { motion } from 'framer-motion';
import UIEventBus from '../EventBus';
import { Easing } from '../Animation';
import { withBase } from '../../../lib/paths';

const icons = withBase('textures/UI/');

const FreeCamToggle: React.FC<{ visible: boolean }> = ({ visible }) => {
    const [freeCamActive, setFreeCamActive] = useState(false);
    const compact = window.innerWidth < 768;
    const iconSize = freeCamActive ? (compact ? 8 : 10) : (compact ? 4 : 6);

    function toggle() {
        const next = !freeCamActive;
        setFreeCamActive(next);
        UIEventBus.dispatch('typingEffect', {});
        UIEventBus.dispatch('freeCamToggle', next);
    }

    return (
        <motion.button
            type="button"
            data-no-scene
            className="icon-control-container"
            tabIndex={visible ? 0 : -1}
            aria-label="自由镜头"
            title={freeCamActive ? '退出自由镜头' : '自由镜头 · 拖动旋转 / 滚动缩放'}
            aria-pressed={freeCamActive}
            onClick={toggle}
            initial="default"
            whileHover="hovering"
            whileTap="active"
        >
            <motion.img
                src={icons + (freeCamActive ? 'mouse.svg' : 'camera.svg')}
                alt=""
                height={iconSize}
                variants={iconVariants}
            />
        </motion.button>
    );
};

const iconVariants = {
    hovering: { opacity: 0.8, transition: { duration: 0.1, ease: 'easeOut' } },
    active: { scale: 0.8, opacity: 0.5, transition: { duration: 0.1, ease: Easing.expOut } },
    default: { scale: 1, opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
};

export default FreeCamToggle;

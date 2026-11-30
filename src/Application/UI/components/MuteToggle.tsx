import React from 'react';
import { motion } from 'framer-motion';
import UIEventBus from '../EventBus';
import { Easing } from '../Animation';
import { withBase } from '../../../lib/paths';

const icons = withBase('textures/UI/');

const MuteToggle: React.FC<{ visible: boolean; muted: boolean }> = ({ visible, muted }) => {
    return (
        <motion.button
            type="button"
            data-no-scene
            className="icon-control-container"
            tabIndex={visible ? 0 : -1}
            aria-label="静音"
            title={muted ? '开启声音' : '静音'}
            aria-pressed={muted}
            onClick={() => UIEventBus.dispatch('muteToggle', !muted)}
            initial="default"
            whileHover="hovering"
            whileTap="active"
        >
            <motion.img
                src={icons + (muted ? 'volume_off.svg' : 'volume_on.svg')}
                alt=""
                width={window.innerWidth < 768 ? 8 : 10}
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

export default MuteToggle;

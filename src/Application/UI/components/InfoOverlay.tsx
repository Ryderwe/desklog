import React, { useEffect, useRef, useState } from 'react';
import UIEventBus from '../EventBus';
import FreeCamToggle from './FreeCamToggle';
import MuteToggle from './MuteToggle';
import { theme } from '../../../theme.config';

interface InfoOverlayProps {
    visible: boolean;
    muted: boolean;
}

const NAME_TEXT = 'DESKLOG';
const TITLE_TEXT = `${theme.name} / PERSONAL BLOG`;
const currentTime = () => new Date().toLocaleTimeString('zh-CN', { hour12: false });

const InfoOverlay: React.FC<InfoOverlayProps> = ({ visible, muted }) => {
    const visibleRef = useRef(visible);
    const [started, setStarted] = useState(false);
    const [nameText, setNameText] = useState('');
    const [titleText, setTitleText] = useState('');
    const [time, setTime] = useState(currentTime);
    const [timeText, setTimeText] = useState('');
    const [textDone, setTextDone] = useState(false);
    const [volumeVisible, setVolumeVisible] = useState(false);
    const [freeCamVisible, setFreeCamVisible] = useState(false);

    useEffect(() => {
        visibleRef.current = visible;
        if (visible) setStarted(true);
    }, [visible]);

    useEffect(() => {
        if (!started) return;
        let timeout: number;

        function typeLine(text: string, render: (text: string) => void, onComplete: () => void) {
            let index = 0;
            function typeNext() {
                if (visibleRef.current) {
                    UIEventBus.dispatch('typingEffect', {});
                }
                index += 1;
                render(text.slice(0, index));
                if (index === text.length) onComplete();
                else timeout = window.setTimeout(typeNext, 50 + Math.random() * 50);
            }
            timeout = window.setTimeout(typeNext, 50 + Math.random() * 50);
        }

        function revealControls() {
            setTextDone(true);
            timeout = window.setTimeout(() => {
                setVolumeVisible(true);
                timeout = window.setTimeout(() => setFreeCamVisible(true), 250);
            }, 250);
        }

        timeout = window.setTimeout(() => {
            typeLine(NAME_TEXT, setNameText, () => {
                typeLine(TITLE_TEXT, setTitleText, () => {
                    typeLine(currentTime(), setTimeText, revealControls);
                });
            });
        }, 400);
        return () => window.clearTimeout(timeout);
    }, [started]);

    useEffect(() => {
        if (!started) return;
        const interval = window.setInterval(() => setTime(currentTime()), 1000);
        return () => window.clearInterval(interval);
    }, [started]);

    useEffect(() => {
        if (visibleRef.current && (volumeVisible || freeCamVisible)) {
            UIEventBus.dispatch('typingEffect', {});
        }
    }, [volumeVisible, freeCamVisible]);

    return (
        <div className="scene-info">
            {nameText && <p className="scene-info-label">{nameText}</p>}
            {titleText && <p className="scene-info-label">{titleText}</p>}
            {timeText && (
                <div className="scene-info-controls">
                    <p className="scene-info-label">{textDone ? time : timeText}</p>
                    {volumeVisible && <MuteToggle visible={visible} muted={muted} />}
                    {freeCamVisible && <FreeCamToggle visible={visible} />}
                </div>
            )}
        </div>
    );
};

export default InfoOverlay;

"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./DesktopSection.module.css";

interface WebcamFeedProps {
    src: string;
    alt: string;
}

const formatTimecode = (totalSeconds: number) => {
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(Math.floor(totalSeconds / 3600))}:${pad(Math.floor(totalSeconds / 60) % 60)}:${pad(totalSeconds % 60)}`;
};

/** The webcam photo, shown as it is, under a camera overlay: REC dot, running timecode and a camera label. */
const WebcamFeed = ({ src, alt }: WebcamFeedProps) => {
    const timecodeRef = useRef<HTMLSpanElement>(null);
    const [signalLost, setSignalLost] = useState(false);

    // The timecode counts up from the moment the window opens. It is written straight to the DOM so the
    // desktop does not re-render every second for it.
    useEffect(() => {
        const startedAt = performance.now();
        const timer = window.setInterval(() => {
            if (!timecodeRef.current) return;
            timecodeRef.current.textContent = formatTimecode(Math.floor((performance.now() - startedAt) / 1000));
        }, 1000);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <div className={styles.camFeed} data-signal={signalLost ? "lost" : undefined}>
            {signalLost ? null : (
                <img src={src} alt={alt} className={styles.camImage} onError={() => setSignalLost(true)} />
            )}
            <div className={styles.camHud} aria-hidden="true">
                <span className={`${styles.camCorner} ${styles.camCornerTL}`} />
                <span className={`${styles.camCorner} ${styles.camCornerTR}`} />
                <span className={`${styles.camCorner} ${styles.camCornerBL}`} />
                <span className={`${styles.camCorner} ${styles.camCornerBR}`} />
                <span className={`${styles.camPlate} ${styles.camRec}`}>
                    <span className={styles.camRecDot} />
                    rec
                </span>
                <span ref={timecodeRef} className={`${styles.camPlate} ${styles.camTime}`}>
                    00:00:00
                </span>
                <span className={`${styles.camPlate} ${styles.camLabel}`}>cam 01</span>
                <span className={styles.camNoSignal}>no signal</span>
            </div>
        </div>
    );
};

export default WebcamFeed;

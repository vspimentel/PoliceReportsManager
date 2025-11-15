import { useMap } from '@vis.gl/react-google-maps';
import { forwardRef, ReactNode, useEffect, useImperativeHandle, useRef } from 'react';
import { createRoot, Root } from 'react-dom/client';

interface EventManagerProps {
    onFullScreenChange: (isFullScreen: boolean) => void;
}

export interface EventManagerRef {
    append: (component: ReactNode) => void;
}

const EventManager = forwardRef<EventManagerRef, EventManagerProps>(({ onFullScreenChange }, ref) => {
    const map = useMap();

    const extraDivRef = useRef<HTMLDivElement | null>(null);
    const rootRef = useRef<Root | null>(null);

    useImperativeHandle(
        ref,
        () => ({
            append: (component: ReactNode) => {
                if (extraDivRef.current && rootRef.current) {
                    rootRef.current.render(component);
                }
            },
        }),
        [],
    );

    useEffect(() => {
        if (!map) return;

        const mapDiv = map.getDiv().children[0] as HTMLElement;

        const listener = map.addListener('bounds_changed', () => {
            const isFullScreen = mapDiv.offsetHeight == window.innerHeight && mapDiv.offsetWidth == window.innerWidth;

            const innerDiv = mapDiv.getElementsByClassName('gm-style')[0] as HTMLElement;

            if (isFullScreen && innerDiv && !extraDivRef.current) {
                const extraDiv = document.createElement('div');
                innerDiv.appendChild(extraDiv);
                extraDiv.classList.add('z-10');
                rootRef.current = createRoot(extraDiv);
                extraDivRef.current = extraDiv;
            } else if (!isFullScreen && extraDivRef.current && rootRef.current) {
                innerDiv.removeChild(extraDivRef.current);
                extraDivRef.current = null;
                rootRef.current.unmount();
                rootRef.current = null;
            }

            onFullScreenChange(isFullScreen);
        });

        return () => listener.remove();
    }, [map]);

    return null;
});

export default EventManager;

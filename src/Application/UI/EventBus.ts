const UIEventBus = {
    on(event: string, callback: (...args: any[]) => void) {
        const listener = (value: Event) => callback((value as CustomEvent).detail);
        document.addEventListener(event, listener);
        return () => document.removeEventListener(event, listener);
    },
    dispatch(event: string, data: any) {
        document.dispatchEvent(new CustomEvent(event, { detail: data }));
    },
};

export default UIEventBus;

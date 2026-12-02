export function xml(value: string) {
    const escaped: Record<string, string> = {
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
    };
    return value.replace(/[&<>"']/g, character => escaped[character]);
}

export function xmlResponse(content: string, type = 'application/xml') {
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${content}`, {
        headers: { 'Content-Type': `${type}; charset=utf-8` },
    });
}

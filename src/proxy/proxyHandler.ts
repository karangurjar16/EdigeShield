// max time to wait for a backend before giving up
const PROXY_TIMEOUT_MS = 30000;

const proxyHandler = async (targetUrl: string, req: Request): Promise<Response> => {
    // combine the backend base url with the incoming request's path + query
    const incoming = new URL(req.url);
    const destination = new URL(incoming.pathname + incoming.search, targetUrl);

    // GET/HEAD requests have no body; forwarding a stream needs duplex: "half"
    const hasBody = req.method !== "GET" && req.method !== "HEAD";

    // abort the backend request if it takes too long (unreachable / hanging host)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);

    try {
        const backendResponse: Response = await fetch(destination, {
            method: req.method,
            headers: req.headers,
            body: hasBody ? req.body : undefined,
            signal: controller.signal,
            ...(hasBody ? { duplex: "half" } : {}),
        } as RequestInit);

        setTimeout(() => {
            console.log("Backend response:", backendResponse);
        }, 10000);
        return backendResponse;
    } finally {
        clearTimeout(timeoutId);
    }
};

export default proxyHandler;

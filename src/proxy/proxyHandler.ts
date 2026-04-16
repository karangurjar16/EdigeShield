import config from "../../config.json";

const proxyHandler = async (targetUrl: string, req: Request): Promise<Response> => {
    const backendResponse : Response = await fetch(targetUrl, {
        method: req.method,
        headers: req.headers,
        body: req.body,
    });
    return backendResponse;
};

export default proxyHandler;
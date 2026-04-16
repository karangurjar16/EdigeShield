import type { Route, Target } from "./types/index";
import config from "../config.json";
import balancer from "./loadBalancer/balancer";
import proxyHandler from "./proxy/proxyHandler";
import handleRequest from "./proxy/ProxyServer";
import type { Server } from "bun";


const server = Bun.serve({
  port: 3000,

  async fetch(req: Request): Promise<Response> {

    //load balancer between the backend servers
    const res: Response = new Response();
    const Res = handleRequest(req, res);


    const targets: Target[] = config.targets.map((target: Target) => ({
      url: target.url,
      weight: target.weight,
      healthy: false,
      connection: 0,
    }));

    const options = {
      method: req.method,
      headers: req.headers,
      body: req.body,
    }

    const route: Route = {
      req,
      targets: targets,
    }

    //health check


    const targetUrl = await balancer(req);

    console.log("Proxying to:", targetUrl);

    const backendResponse: Response = await proxyHandler(targetUrl, req);

    return new Response(backendResponse.body, {
      status: backendResponse.status,
      headers: backendResponse.headers,
    });
  },
});

console.log(`Listening on ${server.url}`);
import type { Route, Target } from "./types/index";
import config from "../config.json";
import balancer from "./loadBalancer/balancer";
import { decrementConnection } from "./loadBalancer/algorithm";
import proxyHandler from "./proxy/proxyHandler";
import handleRequest from "./proxy/ProxyServer";
import type { Server } from "bun";
import healthCheck from "./healthCheck/healthcheck";

const targets: Target[] = config.targets.map((target: Target) => ({
  url: target.url,
  weight: target.weight,
  healthy: false,
  connection: 0,
}));

void healthCheck(targets);


const server = Bun.serve({
  port: 3000,
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);

    const route: Route = {
      path: url.pathname,
      targets: targets,
    }

    const selectedTarget = await balancer(route);

    if (!selectedTarget) {
      return new Response("No healthy backends available", { status: 503 });
    }

    console.log("Proxying to:", selectedTarget.url);

    try {
      const backendResponse: Response = await proxyHandler(selectedTarget.url, req);

      return new Response(backendResponse.body, {
        status: backendResponse.status,
        headers: backendResponse.headers,
      });
    } catch (error) {
      // AbortError => the backend timed out; anything else => unreachable/refused
      if (error instanceof Error && error.name === "AbortError") {
        console.error("Proxy timeout for:", selectedTarget.url);
        return new Response("Gateway Timeout", { status: 504 });
      }
      console.error("Proxy error for:", selectedTarget.url, error);
      return new Response("Bad Gateway", { status: 502 });
    } finally {
      // release the connection slot once the request is done
      decrementConnection(selectedTarget);
    }
  },
});

console.log(`Listening on ${server.url}`);
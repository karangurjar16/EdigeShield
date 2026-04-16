// import config from "../../config.json";
// const backend_servers = config.targets.url;
// let count = 0;
// const balancer = async (req: Request): Promise<string> => {
//     const loadbalancerCon = config.load_balancer;


//     const incomingUrl = new URL(req.url);
//     const server_index = count % backend_servers.length;
//     const targetUrl = backend_servers[server_index] + incomingUrl.pathname + incomingUrl.search;
//     count++;
//     return targetUrl;
// }
// export default balancer;


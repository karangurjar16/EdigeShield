import type { LoadBalancerConfig, Route, Target } from "../types";
import config from "../../config.json";
import { roundRobin, weightedRoundRobin, leastConnections, incrementConnection } from "./algorithm";

const balancer = async (route: Route) => {
    const targets: Target[] = route.targets ?? [];
    // console.log(targets);
    const LoadBalancerConfig = config.load_balancer as LoadBalancerConfig;
//if health check is enabled then only check for the healthy targets otherwise consider all targets are healthy.
    const healthyTargets: Target[] = LoadBalancerConfig.healthCheck?.enabled ? targets.filter((target: Target) => target.healthy) : targets;
    //if no healthy targets then return null
    if (healthyTargets.length === 0) {
        return null;
    }
    const algorithm = LoadBalancerConfig.algorithm ?? "round-robin";
    let selectedTarget: Target;
    switch (algorithm) {
        case "least-connections":
            selectedTarget = leastConnections(healthyTargets);
            break;
        case "weighted-round-robin":
            selectedTarget = weightedRoundRobin(healthyTargets);
            break;
        case "round-robin":
        default:
            selectedTarget = roundRobin(healthyTargets);
            break;
    }
    incrementConnection(selectedTarget);
    console.log("Selected Target:", selectedTarget);
    return selectedTarget;
}
export default balancer;


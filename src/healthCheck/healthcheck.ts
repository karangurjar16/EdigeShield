import type { Target, LoadBalancerConfig } from "../types";

import config from "../../config.json";

const healthCheck = async (targets: Target[]) => {
    const LoadBalancerConfig = config.load_balancer as LoadBalancerConfig;
    if (!LoadBalancerConfig.healthCheck?.enabled) return;

    const runHealthCheck = async () => {
        console.log("Health check started.");
        await checkhealth(targets, LoadBalancerConfig);

        // schedule next run only after current run completes
        setTimeout(runHealthCheck, LoadBalancerConfig.healthCheck!.interval);
    };

    await runHealthCheck();
}

const checkhealth = async (targets: Target[], LoadBalancerConfig: LoadBalancerConfig) => {
    await Promise.all(targets.map(async (target) => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), LoadBalancerConfig.healthCheck?.timeout ?? 5000);
        const healthPath = LoadBalancerConfig.healthCheck?.path ?? "";
        const healthUrl = new URL(healthPath, target.url).toString();

        try {
            const response = await fetch(healthUrl, { signal: controller.signal });
            if (response.ok) {
                target.healthy = true;
            } else {
                target.healthy = false;
            }
        } catch (error) {
            target.healthy = false;
        } finally {
            clearTimeout(timeoutId);
        }
    }));    
}

export default healthCheck;
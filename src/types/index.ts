export interface Target {
    url: string;
    weight?: number;
    healthy?: boolean;
    connection?: number;
}


export interface Route {
    // req: Request
    path?: string;
    // host?: string;
    targets?: Target[];
    // options?: options;
}

export interface LoadBalancerConfig {
    algorithm?: "round-robin" | "weighted-round-robin" | "least-connections";
    healthCheck?: {
        enabled: boolean;
        interval: number;
        timeout: number;
        path?: string;
    };
}

export interface options {
    method: string;
    headers: Headers;
    body: any | null;
}
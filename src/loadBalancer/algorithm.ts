import type { Target } from "../types";

let roundRobinIndex = 0;

export function incrementConnection(target: Target): void {
  target.connection = (target.connection ?? 0) + 1;
}

export function decrementConnection(target: Target): void {
  target.connection = Math.max(0, (target.connection ?? 1) - 1);
}

export function roundRobin(targets: Target[]): Target {
  const target = targets[roundRobinIndex % targets.length] as Target;
  if (!target) throw new Error("No targets");
  roundRobinIndex = (roundRobinIndex + 1) % targets.length;
  return target;
}

export function weightedRoundRobin(targets: Target[]): Target {
  let totalWeight = 0;
  let best: Target | null = null;
  let bestWeight = -1;

  for (const target of targets) {
    const weight = target.weight ?? 1;
    totalWeight += weight;
    const t = target as Target & { _currentWeight?: number };
    t._currentWeight = (t._currentWeight ?? 0) + weight;
    if (t._currentWeight > bestWeight) {
      bestWeight = t._currentWeight;
      best = target;
    }
  }

  if (!best) throw new Error("No targets");

  const selected = best as Target & { _currentWeight?: number };
  selected._currentWeight! -= totalWeight;
  return best;
}

export function leastConnections(targets: Target[]): Target {
  // weighted least-connections: minimize load per unit of capacity
  // (connections / weight) so stronger servers hold proportionally more.
  return targets.reduce((best, current) => {
    const bestRatio = (best.connection ?? 0) / (best.weight ?? 1);
    const currentRatio = (current.connection ?? 0) / (current.weight ?? 1);
    return currentRatio < bestRatio ? current : best;
  });
}
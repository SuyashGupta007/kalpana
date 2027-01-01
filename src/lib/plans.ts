import type { PlanDefinition, PlanId } from "@/types/kalpanaflix";

export const PLANS: PlanDefinition[] = [
  {
    id: "mobile",
    name: "Mobile",
    tagline: "480p",
    monthlyPriceInr: 149,
    quality: "Fair",
    resolution: "480p",
    spatialAudio: false,
    devices: "Mobile phone, tablet",
    concurrentStreams: 1,
    downloadDevices: 1,
    gradient: "linear-gradient(149deg, #1d529d 0%, #6c1f41 100%)",
  },
  {
    id: "basic",
    name: "Basic",
    tagline: "720p (HD)",
    monthlyPriceInr: 199,
    quality: "Good",
    resolution: "720p (HD)",
    spatialAudio: false,
    devices: "TV, computer, mobile phone, tablet",
    concurrentStreams: 1,
    downloadDevices: 1,
    gradient: "linear-gradient(149deg, #1d529d 0%, #9b26b6 100%)",
  },
  {
    id: "standard",
    name: "Standard",
    tagline: "1080p (Full HD)",
    monthlyPriceInr: 499,
    quality: "Great",
    resolution: "1080p (Full HD)",
    spatialAudio: false,
    devices: "TV, computer, mobile phone, tablet",
    concurrentStreams: 2,
    downloadDevices: 2,
    gradient: "linear-gradient(149deg, #1d529d 0%, #b038dc 100%)",
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "4K (Ultra HD) + HDR",
    monthlyPriceInr: 649,
    quality: "Best",
    resolution: "4K (Ultra HD) + HDR",
    spatialAudio: true,
    devices: "TV, computer, mobile phone, tablet",
    concurrentStreams: 4,
    downloadDevices: 6,
    gradient: "linear-gradient(149deg, #1d529d 0%, #e50914 100%)",
    popular: true,
  },
];

export function getPlanById(id: PlanId): PlanDefinition {
  return PLANS.find((p) => p.id === id) ?? PLANS[3];
}

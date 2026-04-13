import { SERVICES, SITE, NETWORK } from "@/lib/config"

export const dynamic = "force-dynamic"

export function GET() {
  return Response.json({
    name: SITE.name,
    protocol: "x402",
    network: NETWORK,
    services: SERVICES,
  })
}

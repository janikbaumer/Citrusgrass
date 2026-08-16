import RequestDatePageClient from "./RequestDatePageClient";

export async function generateStaticParams() {
  return [{ propertyId: "placeholder" }];
}

export default function RequestDatePage() {
  return <RequestDatePageClient />;
}

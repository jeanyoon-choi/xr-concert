import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findRosePage, findRoseVersion, roseVersions } from "@/components/rose/versions";

export const dynamicParams = false;

// The version path leads the title so open tabs read "v0/phones · …" first.
export async function generateMetadata({ params }: { params: Promise<{ experiment: string[] }> }): Promise<Metadata> {
  const { experiment: path } = await params;
  return { title: `${path.join("/")} · rose` };
}

export function generateStaticParams() {
  return roseVersions.flatMap((version) => [
    { experiment: [version.key] },
    ...version.interfaces.map((entry) => ({ experiment: [version.key, entry.key] })),
  ]);
}

export default async function RoseExperimentPage({ params }: { params: Promise<{ experiment: string[] }> }) {
  const { experiment: path } = await params;
  if (path.length > 2) notFound();

  const version = findRoseVersion(path[0]!);
  if (!version) notFound();

  const page = path.length === 1 ? version : findRosePage(version, path[1]!);
  if (!page) notFound();

  const { default: Component } = await page.load();
  return <Component />;
}

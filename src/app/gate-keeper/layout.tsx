import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Sign in", robots: "noindex, nofollow, noarchive, nosnippet, noimageindex" };
export default function Layout({ children }: { children: ReactNode }) { return children; }

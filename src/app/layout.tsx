import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "VEXORIANT PCB Studio",
  description: "Design. Simulate. Build. Innovate. A modern PCB workspace for students and engineers.",
  icons: { icon: "/vexoriant-logo.svg", shortcut: "/vexoriant-logo.svg", apple: "/vexoriant-logo.svg" }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "VEXORIANT PCB Studio",
  description: "Design. Simulate. Build. Innovate. A modern PCB workspace for students and engineers."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
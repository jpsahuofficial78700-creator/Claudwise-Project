import "./globals.css";
import Nav from "../components/Nav";
export const metadata = { title: "CloudWise" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="md:flex"><Nav /><div className="min-w-0 flex-1">{children}</div></body></html>;
}

import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";

const NotFound = () => (
  <main className="min-h-[80vh] px-5 flex items-center justify-center text-center">
    <SEO title="Page not found" noindex />
    <div>
      <h1 className="text-5xl sm:text-6xl font-bold tracking-tighter">Nothing at this address.</h1>
      <p className="mt-5 text-lg text-muted-foreground">The page may have moved when the site was simplified.</p>
      <Link to="/" className="mt-7 inline-block text-foreground underline underline-offset-4 hover:text-accent">Back to the home page</Link>
    </div>
  </main>
);

export default NotFound;

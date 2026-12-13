import { ButtonLink, Container } from "@/components/ui";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <Container className="flex flex-1 flex-col items-center justify-center py-24 text-center">
        <p className="bg-gradient-to-br from-emerald-500 to-teal-600 bg-clip-text text-8xl font-extrabold text-transparent">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-ink">Page not found</h1>
        <p className="mt-2 text-slate-600">The page you are looking for does not exist or has moved.</p>
        <ButtonLink href="/" className="mt-6">Go home</ButtonLink>
      </Container>
    </SiteShell>
  );
}

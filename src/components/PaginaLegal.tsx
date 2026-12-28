import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { legalConfig } from "@/data/legalConfig";

export function PaginaLegal({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[72ch] px-4 pt-10 text-base leading-relaxed text-pretty wrap-break-word sm:px-6 lg:pt-14 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-bosque [&_dt]:font-medium [&_dd]:mb-3 [&_dd]:text-muted-foreground [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_li]:mb-2 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="font-serif text-5xl leading-none tracking-[-0.02em] sm:text-6xl">{titulo}</h1>
        <p className="mt-4 text-sm text-muted-foreground">Última actualización: {legalConfig.lastUpdated}</p>
        {children}
      </main>
      <Footer />
    </>
  );
}

export function Titular() {
  const { ownerName, nif, address, email, domain } = legalConfig;
  return (
    <dl>
      <dt>Titular</dt>
      <dd>{ownerName}</dd>
      <dt>NIF</dt>
      <dd>{nif}</dd>
      <dt>Domicilio</dt>
      <dd>{address}</dd>
      <dt>Correo electrónico</dt>
      <dd>
        <a href={`mailto:${email}`}>{email}</a>
      </dd>
      <dt>Sitio web</dt>
      <dd>{domain}</dd>
    </dl>
  );
}

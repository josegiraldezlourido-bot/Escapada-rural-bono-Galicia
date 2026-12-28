import assert from "node:assert/strict";
import { test } from "node:test";
import { type Anuncio, clienteAdsense, resolverAnuncio } from "./adsConfig.ts";

test("AdSense solo se activa con cuenta y bloque válidos", () => {
  const bloque = (slotId: string): Anuncio => ({ mode: "adsense", slotId, format: "auto", responsive: true });
  assert.equal(clienteAdsense(" ca-pub-123 "), "ca-pub-123");
  for (const malo of [undefined, "", "pub-123", 'ca-pub-1"><script>']) assert.equal(clienteAdsense(malo), undefined);
  assert.equal(resolverAnuncio(bloque("456"), "ca-pub-123").mode, "adsense");
  assert.equal(resolverAnuncio(bloque(""), "ca-pub-123").mode, "fallback");
  assert.equal(resolverAnuncio(bloque("456"), "").mode, "fallback");
  assert.equal(resolverAnuncio({ mode: "custom", titulo: "", texto: "", cta: "", url: "" }, "").mode, "custom");
});

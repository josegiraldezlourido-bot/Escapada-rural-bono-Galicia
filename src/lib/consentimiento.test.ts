import assert from "node:assert/strict";
import { test } from "node:test";
import { vigente } from "./consentimiento.ts";

test("el consentimiento caduca al año e ignora datos corruptos", () => {
  const dia = 24 * 3600 * 1000;
  const guardado = { decision: "aceptadas", fecha: 0 };
  assert.deepEqual(vigente(guardado, 364 * dia), guardado);
  assert.deepEqual(vigente(guardado, 366 * dia), {});
  for (const malo of [undefined, null, "x", { decision: "si", fecha: 0 }, { decision: "aceptadas" }]) assert.deepEqual(vigente(malo, 1), {});
});

/**
 * Transforma um valor livre (ID de usuário, termo de busca) num trecho de chave
 * de cache seguro e sem colisões: caracteres fora de [A-Za-z0-9-] viram _hex_.
 */
export function cacheKeyPart(value: string): string {
  return value.replace(
    /[^A-Za-z0-9-]/g,
    (c) => `_${c.codePointAt(0)!.toString(16)}_`,
  );
}

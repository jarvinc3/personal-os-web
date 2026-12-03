import type { QueryClient, QueryKey } from "@tanstack/react-query"

/** Lista o agregado que se refresca; nunca el prefijo que contiene el detalle. */
export type DeletedEntityListQuery = {
  queryKey: QueryKey
  /** `true` cuando la key del listado es a la vez prefijo de otras queries. */
  exact?: boolean
}

export type AfterEntityDeletedInput = {
  queryClient: QueryClient
  /** Navegación inyectada para que el helper no dependa de Next. */
  replace: (href: string) => void
  /** El registro borrado y sus hijos: no deben volver a pedirse. */
  detailKeys: readonly QueryKey[]
  /** Solo listados y agregados. */
  listKeys: readonly DeletedEntityListQuery[]
  href: string
}

/**
 * Saca el detalle de la caché y navega antes de refrescar los listados, así la
 * pantalla que sigue montada nunca vuelve a pedir el registro borrado.
 */
export async function afterEntityDeleted({
  queryClient,
  replace,
  detailKeys,
  listKeys,
  href,
}: AfterEntityDeletedInput): Promise<void> {
  await Promise.all(
    detailKeys.map((queryKey) => queryClient.cancelQueries({ queryKey }))
  )
  for (const queryKey of detailKeys) {
    queryClient.removeQueries({ queryKey })
  }

  replace(href)

  for (const listQuery of listKeys) {
    void queryClient.invalidateQueries(listQuery)
  }
}

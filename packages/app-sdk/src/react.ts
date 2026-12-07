import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { getApp } from './index';
import type { EntityRecord, Filters, ListOptions } from './types';

export const entityKeys = {
  all: (entity: string) => ['entity', entity] as const,
  list: (entity: string, filters?: Filters, options?: ListOptions) => ['entity', entity, 'list', filters ?? {}, options ?? {}] as const,
  item: (entity: string, id: string) => ['entity', entity, 'item', id] as const,
};

/** For route loaders: prefetch with the same key the hook uses so SSR data hydrates without a refetch. */
export function entityListQuery(entity: string, filters?: Filters, options?: ListOptions) {
  return {
    queryKey: entityKeys.list(entity, filters, options),
    queryFn: () => getApp().db.entity(entity).list(filters, options),
  };
}

export function entityItemQuery(entity: string, id: string) {
  return { queryKey: entityKeys.item(entity, id), queryFn: () => getApp().db.entity(entity).get(id) };
}

export const prefetchEntityList = (qc: QueryClient, entity: string, filters?: Filters, options?: ListOptions) =>
  qc.ensureQueryData(entityListQuery(entity, filters, options));

export function useEntityList<T extends Record<string, unknown> = Record<string, unknown>>(
  entity: string,
  filters?: Filters,
  options?: ListOptions,
) {
  return useQuery({ ...entityListQuery(entity, filters, options), select: (rows) => rows as EntityRecord<T>[] });
}

export function useEntityItem<T extends Record<string, unknown> = Record<string, unknown>>(entity: string, id: string | undefined) {
  return useQuery({
    queryKey: entityKeys.item(entity, id ?? ''),
    queryFn: () => getApp().db.entity(entity).get(id as string) as Promise<EntityRecord<T>>,
    enabled: !!id,
  });
}

export function useCreateEntity<T extends Record<string, unknown> = Record<string, unknown>>(entity: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<T>) => getApp().db.entity(entity).create(payload as Record<string, unknown>),
    onSuccess: () => qc.invalidateQueries({ queryKey: entityKeys.all(entity) }),
  });
}

export function useUpdateEntity<T extends Record<string, unknown> = Record<string, unknown>>(entity: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string } & Partial<T>) =>
      getApp().db.entity(entity).update(id, payload as Record<string, unknown>),
    onSuccess: () => qc.invalidateQueries({ queryKey: entityKeys.all(entity) }),
  });
}

export function useDeleteEntity(entity: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => getApp().db.entity(entity).delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: entityKeys.all(entity) }),
  });
}

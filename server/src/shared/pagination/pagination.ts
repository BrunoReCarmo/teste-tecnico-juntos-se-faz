export interface PaginationParams {
  readonly page: number;
  readonly limit: number;
}

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
  readonly hasNext: boolean;
  readonly hasPrev: boolean;
}

export interface PaginatedResult<TItem> {
  readonly items: readonly TItem[];
  readonly pagination: PaginationMeta;
}

export function parsePagination(
  rawPage: unknown,
  rawLimit: unknown,
  defaultLimit = 12,
  maxLimit = 50,
): PaginationParams {
  const parsedPage = typeof rawPage === 'string' ? Number.parseInt(rawPage, 10) : Number.NaN;
  const parsedLimit = typeof rawLimit === 'string' ? Number.parseInt(rawLimit, 10) : Number.NaN;

  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit >= 1 ? Math.min(parsedLimit, maxLimit) : defaultLimit;

  return { page, limit };
}

export function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

/** The one response envelope of the API, for success and failure alike. */
export interface ApiResponse<T> {
    isSuccess: boolean;
    data: T;
    message?: string | null;
    errors?: string[] | null;
    code?: string | null;
    fieldErrors?: Record<string, string[]> | null;
    traceId?: string | null;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageIndex: number;
    pageSize: number;
    totalPages: number;
}

export interface ValidationError {
    name: string;
    description: string;
}

/** The one response envelope of the API (aligned with MasterTemplate GenericBaseResponse<T>). */
export interface ApiResponse<T> {
    succeeded: boolean;
    statusCode?: number;
    data: T;
    message?: string | null;
    errors?: string[] | null;
    validationErrors?: ValidationError[] | null;
    meta?: unknown;
    code?: string | null;
    traceId?: string | null;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageIndex: number;
    pageSize: number;
    totalPages: number;
}

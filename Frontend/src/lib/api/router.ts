/** Every API endpoint path, relative to the base URL (which already ends in /api). */
export const Router = {
    Auth: {
        Prefix: '/auth/',
        Login: '/auth/login',
        Refresh: '/auth/refresh',
        Logout: '/auth/logout',
    },
    Account: {
        Stats: '/account/stats',
        Profile: '/account/profile',
    },
    Categories: {
        List: '/categories',
        Paged: '/categories/paged',
        ById: (id: number) => `/categories/${id}`,
    },
    SubCategories: {
        List: '/subcategories',
        Paged: '/subcategories/paged',
        ById: (id: number) => `/subcategories/${id}`,
    },
    Questions: {
        List: '/questions',
        StatusCounts: '/questions/status-counts',
        Selection: '/questions/selection',
        BulkPublish: '/questions/bulk/publish',
        BulkUnpublish: '/questions/bulk/unpublish',
        BulkDelete: '/questions/bulk/delete',
        BulkLevel: '/questions/bulk/level',
        BulkTopic: '/questions/bulk/topic',
        BulkMove: '/questions/bulk/move',
        ById: (id: number) => `/questions/${id}`,
        BySubCategory: (subCategoryId: number) => `/questions/by-subcategory/${subCategoryId}`,
        ByCategory: (categoryId: number) => `/questions/by-category/${categoryId}`,
        ToggleStatus: (id: number) => `/questions/${id}/toggle-status`,
        Examples: (questionId: number) => `/questions/${questionId}/examples`,
        ExampleById: (questionId: number, exampleId: number) => `/questions/${questionId}/examples/${exampleId}`,
        ReorderExamples: (questionId: number) => `/questions/${questionId}/examples/reorder`,
    },
    Users: {
        List: '/users',
        Summary: '/users/summary',
        ById: (id: number) => `/users/${id}`,
        ToggleStatus: (id: number) => `/users/${id}/toggle-status`,
    },
    Lookups: {
        Roles: '/lookups/roles',
        Categories: '/lookups/categories',
        SubCategories: '/lookups/sub-categories',
        Users: '/lookups/users',
        Statuses: '/lookups/statuses',
    },
    Uploads: {
        General: '/uploads/general',
    },
} as const;

/** id/categoryId are number from API; route params may be string. */
export interface SubCategory {
    id: number | string;
    name: string;
    categoryId: number | string;
    displayOrder?: number;
    categoryName?: string;
    version?: string | null;
}

export interface Category {
    id: number | string;
    name: string;
    description?: string | null;
    isActive?: boolean;
    displayOrder?: number;
    subCategories: SubCategory[];
    version?: string | null;
}

export interface CategoriesQuery {
    search?: string;
    isActive?: boolean;
    sortBy?: 'DisplayOrder' | 'Name' | 'Id';
    sortDescending?: boolean;
    page?: number;
    pageSize?: number;
}

export interface ModulesQuery {
    search?: string;
    categoryId?: number;
    sortBy?: 'DisplayOrder' | 'Name' | 'Category';
    sortDescending?: boolean;
    page?: number;
    pageSize?: number;
}

export interface CreateCategoryPayload {
    name: string;
    description?: string;
    isActive: boolean;
    displayOrder?: number;
}

/** Update semantics: an absent field is left as it is, an empty string clears it. */
export interface UpdateCategoryPayload {
    name: string;
    description?: string;
    isActive?: boolean;
    displayOrder?: number;
    version?: string | null;
}

export interface UpdateModulePayload {
    name: string;
    displayOrder?: number;
    version?: string | null;
}

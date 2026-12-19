/** id is number from API; may be string from route/display. */
export interface User {
    id: number | string;
    fullName: string;
    email: string;
    role: string;
    status: string;
    profilePicture?: string | null;
    version?: string | null;
}

export interface UsersQuery {
    search?: string;
    role?: 'Admin' | 'User';
    status?: 'Active' | 'Inactive';
    sortBy?: 'Name' | 'Email' | 'Role' | 'Status';
    sortDescending?: boolean;
    page?: number;
    pageSize?: number;
}

export interface UserSummary {
    total: number;
    active: number;
    admins: number;
}

export interface CreateUserDto {
    fullName: string;
    email: string;
    password: string;
    role: string;
    profilePicture?: string;
}

/** Update semantics: an absent field is left as it is, an empty string clears it. */
export interface UpdateUserDto {
    fullName: string;
    email: string;
    role?: string;
    profilePicture?: string;
    version?: string | null;
}

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    account_type: 'student' | 'company' | 'mentor' | 'editor' | 'admin' | 'super_admin';
    roles: string[];
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
        roles: string[];
        permissions: string[];
    };
    flash: {
        success: string | null;
        error: string | null;
    };
    notifications: {
        unread: number;
        recent: { id: string; message: string; url: string | null; read: boolean; created_at: string }[];
    } | null;
};

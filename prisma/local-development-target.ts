export function assertLocalDevelopmentTarget(): void {
    const url = URL.parse(process.env.DATABASE_URL?.trim() ?? '');
    const port = process.env.POSTGRES_PORT?.trim() || '5432';
    if (
        process.env.NODE_ENV === 'production' ||
        process.env.NODE_ENV === 'test' ||
        !url ||
        !['postgres:', 'postgresql:'].includes(url.protocol) ||
        url.hostname !== '127.0.0.1' ||
        !['5432', '5433'].includes(port) ||
        url.port !== port ||
        url.pathname !== '/next_role_dev' ||
        url.username !== 'next_role_dev' ||
        !url.password ||
        url.search ||
        url.hash
    ) {
        throw new Error(
            'Use the local next_role_dev database and role on 127.0.0.1:5432 or :5433 in DATABASE_URL, without URL options. Production and test modes are refused.'
        );
    }
}

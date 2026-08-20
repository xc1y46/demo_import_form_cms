export const pagingQuery = (pageIndex: number = 1, pageSize: number = 10) => {
    return `
        LIMIT ${pageSize}
        OFFSET ${(pageIndex - 1) * pageSize}
    `; 
};
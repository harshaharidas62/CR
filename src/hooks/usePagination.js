import { useMemo, useState } from 'react';
import { DEFAULT_PAGE_SIZE } from '../utils/constants';

export function usePagination(items = [], initialPageSize = DEFAULT_PAGE_SIZE) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return items.slice(startIndex, startIndex + pageSize);
  }, [items, safePage, pageSize]);

  const goToPage = (page) => {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
  };

  const changePageSize = (nextSize) => {
    setPageSize(Number(nextSize));
    setCurrentPage(1);
  };

  return {
    currentPage: safePage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    goToPage,
    changePageSize,
    resetPage: () => setCurrentPage(1),
  };
}

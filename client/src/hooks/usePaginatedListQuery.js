import { useCallback, useMemo, useState } from 'react';

const usePaginatedListQuery = ({ initialPage = 1, limit = 8, withStatus = false, initialExtra = {} } = {}) => {
  const [page, setPage] = useState(initialPage);
  const [searchQuery, setSearchQueryState] = useState('');
  const [statusFilter, setStatusFilterState] = useState('');
  const [meta, setMeta] = useState(null);
  const [extraParams, setExtraParams] = useState(initialExtra);

  const setSearchQuery = useCallback((value) => {
    setSearchQueryState(value);
    setPage(1);
  }, []);

  const setStatusFilter = useCallback((value) => {
    setStatusFilterState(value);
    setPage(1);
  }, []);

  const goPrevious = useCallback(() => {
    setPage((current) => Math.max(current - 1, 1));
  }, []);

  const goNext = useCallback(() => {
    setPage((current) => current + 1);
  }, []);

  const query = useMemo(() => {
    const params = {
      page,
      limit,
      q: searchQuery || undefined
    };

    if (withStatus) {
      params.status = statusFilter || undefined;
    }

    Object.entries(extraParams || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params[key] = value;
      }
    });

    return params;
  }, [extraParams, limit, page, searchQuery, statusFilter, withStatus]);

  return {
    page,
    setPage,
    query,
    meta,
    setMeta,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    extraParams,
    setExtraParams,
    goPrevious,
    goNext
  };
};

export default usePaginatedListQuery;

import { useCallback, useEffect, useState } from 'react';

const usePaginatedResource = ({ fetcher, query, onError } = {}) => {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetcher(query);
      setItems(result.items || []);
      setMeta(result.meta || null);
      return result;
    } catch (error) {
      setItems([]);
      setMeta(null);
      if (onError) onError(error);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetcher, onError, query]);

  const optimisticInsert = useCallback((item, { prepend = true, trimTo } = {}) => {
    setItems((prev) => {
      const next = prepend ? [item, ...prev] : [...prev, item];
      if (trimTo && next.length > trimTo) {
        return next.slice(0, trimTo);
      }
      return next;
    });
    setMeta((prev) =>
      prev
        ? {
            ...prev,
            total: (prev.total || 0) + 1
          }
        : prev
    );
  }, []);

  const optimisticUpdate = useCallback((id, patch) => {
    setItems((prev) =>
      prev.map((item) => (item._id === id ? { ...item, ...(typeof patch === 'function' ? patch(item) : patch) } : item))
    );
  }, []);

  const optimisticRemove = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item._id !== id));
    setMeta((prev) =>
      prev
        ? {
            ...prev,
            total: Math.max((prev.total || 1) - 1, 0)
          }
        : prev
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    items,
    meta,
    loading,
    reload: load,
    optimisticInsert,
    optimisticUpdate,
    optimisticRemove
  };
};

export default usePaginatedResource;

"use client";

import { useEffect, useState, useCallback } from "react";
import type { Notice, PaginatedNotices, NoticeCategory } from "@/src/types";
import { filterDummyNotices } from "@/src/lib/dummy-data";

interface UseNoticesOptions {
  search?: string;
  department?: string;
  category?: NoticeCategory;
  page?: number;
  limit?: number;
}

export function useNotices(opts: UseNoticesOptions = {}) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [pagination, setPagination] = useState<PaginatedNotices["pagination"]>({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingDummyData, setUsingDummyData] = useState(false);

  const loadNotices = useCallback(async () => {
    const params = new URLSearchParams();
    if (opts.search) params.set("search", opts.search);
    if (opts.department) params.set("department", opts.department);
    if (opts.category) params.set("category", opts.category);
    if (opts.page) params.set("page", String(opts.page));
    if (opts.limit) params.set("limit", String(opts.limit));

    const res = await fetch(`/api/notices?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to load notices");
    return res.json();
  }, [opts.search, opts.department, opts.category, opts.page, opts.limit]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await loadNotices();
      setNotices(data.notices || []);
      setPagination(
        data.pagination || { page: 1, limit: 20, total: 0, pages: 0 }
      );
      setUsingDummyData(false);
    } catch {
      const fallback = filterDummyNotices({
        search: opts.search,
        department: opts.department,
        category: opts.category,
        limit: opts.limit,
      });
      setNotices(fallback);
      setPagination({
        page: 1,
        limit: opts.limit || 20,
        total: fallback.length,
        pages: 1,
      });
      setUsingDummyData(true);
    } finally {
      setLoading(false);
    }
  }, [loadNotices, opts.search, opts.department, opts.category, opts.limit]);

  useEffect(() => {
    let active = true;
    loadNotices()
      .then((data) => {
        if (!active) return;
        setNotices(data.notices || []);
        setPagination(
          data.pagination || { page: 1, limit: 20, total: 0, pages: 0 }
        );
        setUsingDummyData(false);
        setError("");
      })
      .catch(() => {
        if (!active) return;
        const fallback = filterDummyNotices({
          search: opts.search,
          department: opts.department,
          category: opts.category,
          limit: opts.limit,
        });
        setNotices(fallback);
        setPagination({
          page: 1,
          limit: opts.limit || 20,
          total: fallback.length,
          pages: 1,
        });
        setUsingDummyData(true);
        setError("");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadNotices, opts.search, opts.department, opts.category, opts.limit]);

  return { notices, pagination, loading, error, usingDummyData, refetch };
}

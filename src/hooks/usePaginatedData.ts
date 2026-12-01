import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCompAlert } from "./useCompAlert";
import { getClientErrorMessage } from "@/lib/errors/clientErrors";
import { responseLogOut } from "@/lib/ResponseLogOut";
import { FeedbackRequestStatus } from "@/generated/enums";

type PaginationMeta = {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type CountsType = {
  availabilityCounts: number;
  totalDuration: string;
};

type DashboardStats = {
  totalEvents: number;
  assignedEvents: number;
  attendedEvents: number;
  upcomingEvents: number;
  endedEvents: number;
  liveEvents: number;
  totalDurationHours: string;
  totalAvailableSlots: number;
};

type EventFeedbackType = {
  id: string;
  userId: string | null;
  updatedAt: Date | null;
  createdAt: Date;
  updatedById: string | null;
  rating: number | null;
  feedback: string | null;
  eventId: string;
  requestStatus: FeedbackRequestStatus;
  requestedAt: Date;
  respondedAt: Date | null;
  responded: boolean;
};

function usePaginatedData<T>(
  url: string,
  initialData: T,
  stopFetch?: boolean | null,
  dependencies?: unknown,
) {
  const [data, setData] = useState<T>(initialData);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationMeta | null>();
  const [counts, setCounts] = useState<CountsType | null>();
  const [stats, setStats] = useState<DashboardStats>();
  const [eventFeedbacks, setEventFeedbacks] = useState<EventFeedbackType[]>();

  const { triggerCompAlert } = useCompAlert();
  const triggerCompAlertRef = useRef(triggerCompAlert);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!url || stopFetch) return;

        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();
        setIsLoading(true);
        setError(false);
        const response = await axios.get(url, {
          signal: abortControllerRef.current.signal,
        });
        const responseData = response.data?.records || response.data;
        setData(responseData.data || responseData);
        if (responseData.pagination) {
          setPagination(responseData.pagination);
        }
        if (responseData.counts) {
          setCounts(responseData.counts);
        }

        if (responseData.stats) {
          setStats(responseData.stats);
        }

        if (responseData.eventFeedbacks) {
          setEventFeedbacks(responseData.eventFeedbacks);
        }
        setIsLoading(false);
      } catch (error) {
        if (error instanceof Error && error.name === "CanceledError") {
          setIsLoading(true);
          return;
        }
        setError(true);
        const message = getClientErrorMessage(error);

        triggerCompAlertRef.current({
          message: `${message}`,
          type: "error",
          isOpened: true,
        });

        responseLogOut({ message: message });

        setIsLoading(false);
      }
    };
    fetchData();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [url, dependencies, stopFetch]);

  const refetch = useCallback(async () => {
    try {
      if (!url) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      setIsLoading(true);
      setError(false);

      const response = await axios.get(url, {
        signal: abortControllerRef.current.signal,
      });

      const responseData = response.data?.records || response.data;

      setData(responseData.data || responseData);

      if (responseData.pagination) {
        setPagination(responseData.pagination);
      }

      if (responseData.counts) {
        setCounts(responseData.counts);
      }

      if (responseData.stats) {
        setStats(responseData.stats);
      }

      if (responseData.eventFeedbacks) {
        setEventFeedbacks(responseData.eventFeedbacks);
      }

      setIsLoading(false);
    } catch (error) {
      if (error instanceof Error && error.name === "CanceledError") {
        return;
      }

      setError(true);

      const message = getClientErrorMessage(error);

      triggerCompAlertRef.current({
        message,
        type: "error",
        isOpened: true,
      });

      responseLogOut({ message });
      setIsLoading(false);
    }
  }, [url]);

  return {
    data,
    isLoading,
    error,
    pagination,
    refetch,
    counts,
    stats,
    eventFeedbacks,
  };
}

export default usePaginatedData;

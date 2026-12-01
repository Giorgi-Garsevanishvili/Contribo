import { useCallback, useEffect, useRef, useState } from "react";
import { useCompAlert } from "./useCompAlert";
import axios from "axios";
import { getClientErrorMessage } from "@/lib/errors/clientErrors";
import { responseLogOut } from "@/lib/ResponseLogOut";

export function useFetchData<T>(
  url: string,
  dependencies: string[] | boolean[] = [],
  onSuccess?: VoidFunction,
) {
  const [data, setData] = useState<T>();
  const [success, setSuccess] = useState(false);
  const [pagination, setPagination] = useState();
  const [isLoadingFetch, setIsLoadingFetch] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { triggerCompAlert } = useCompAlert();
  const triggerCompAlertRef = useRef(triggerCompAlert);
  const onSuccessRef = useRef(onSuccess);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    triggerCompAlertRef.current = triggerCompAlert;
  }, [triggerCompAlert]);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  // Convert the string array into a stable dependency value.
  const dependenciesKey = JSON.stringify(dependencies);

  useEffect(() => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const fetchData = async () => {
      try {
        setIsLoadingFetch(true);
        setError(null);
        setSuccess(false);

        const response = await axios.get(url, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const responseData = response.data?.records || response.data;

        setData(responseData.data || responseData);

        if (responseData.pagination) {
          setPagination(responseData.pagination);
        }

        onSuccessRef.current?.();

        setSuccess(true);
      } catch (error) {
        if (axios.isCancel(error) || controller.signal.aborted) return;

        setSuccess(false);
        setError(`${error}`);
        const message = getClientErrorMessage(error);
        triggerCompAlertRef.current({
          message,
          type: "error",
          isOpened: true,
        });

        responseLogOut({ message });
      } finally {
        if (abortControllerRef.current === controller) {
          setIsLoadingFetch(false);
          abortControllerRef.current = null;
        }
      }
    };

    void fetchData();

    return () => {
      controller.abort();

      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    };
  }, [url, dependenciesKey]);

  const refetch = useCallback(async () => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setIsLoadingFetch(true);
      setError(null);
      setSuccess(false);
      const response = await axios.get(url, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;
      const responseData = response.data?.records || response.data;
      setData(responseData.data || responseData);
      if (responseData.pagination) {
        setPagination(responseData.pagination);
      }

      setSuccess(true);
    } catch (error) {
      if (axios.isCancel(error) || controller.signal.aborted) return;

      setSuccess(false);
      setError(`${error}`);

      const message = getClientErrorMessage(error);
      triggerCompAlertRef.current({
        message,
        type: "error",
        isOpened: true,
      });

      responseLogOut({ message });
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoadingFetch(false);
        abortControllerRef.current = null;
      }
    }
  }, [url]);

  return {
    data,
    isLoadingFetch,
    error,
    refetch,
    success,
    pagination,
  };
}

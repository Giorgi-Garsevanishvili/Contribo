import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RegionDataUpdateTypeAdmin,
  RegionFormPropsType,
} from "./regionAdminTypes";
import { useCompAlert } from "@/hooks/useCompAlert";
import { REGION_QUERY_KEY } from "@/lib/queryKeys";
import { getRegionAdmin } from "@/services/region/getRegionAdmin";
import { updateRegionAdmin } from "@/services/region/updateRegionAdmin";
import { getClientErrorMessage } from "@/lib/errors/clientErrors";
import { RegionDataUpdateAdmin } from "@/lib/zod";
import { Region } from "@/generated/client";
import { useForm } from "react-hook-form";

export const useRegionAdminForm = ({
  axiosGet,
  axiosPatch,
}: RegionFormPropsType) => {
  const queryClient = useQueryClient();
  const { triggerCompAlert } = useCompAlert();

  const form = useForm<RegionDataUpdateTypeAdmin>({
    resolver: zodResolver(RegionDataUpdateAdmin),
    defaultValues: {
      name: "",
      logo: "",
      email: "",
      phone: "",
      description: "",
      address: "",
      website: "",
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const regionQuery = useQuery<Region>({
    queryKey: [REGION_QUERY_KEY, axiosGet],
    queryFn: () => getRegionAdmin(axiosGet),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: RegionDataUpdateTypeAdmin) =>
      updateRegionAdmin(axiosPatch, payload),
  });

  const onSubmit = (data: RegionDataUpdateTypeAdmin) => {
    const payload = Object.fromEntries(
      Object.entries(form.formState.dirtyFields)
        .filter(([, isDirty]) => isDirty)
        .map(([key]) => [key, data[key as keyof RegionDataUpdateTypeAdmin]]),
    ) as Partial<RegionDataUpdateTypeAdmin>;

    if (Object.keys(payload).length === 0) return;

    updateMutation.mutate(payload, {
      onSuccess: async (response) => {
        await queryClient.invalidateQueries({
          queryKey: [REGION_QUERY_KEY, axiosGet],
        });

        form.reset({
          name: response.data.name ?? "",
          logo: response.data.logo ?? "",
          email: response.data.email ?? "",
          phone: response.data.phone ?? "",
          description: response.data.description ?? "",
          address: response.data.address ?? "",
          website: response.data.website ?? "",
        });

        triggerCompAlert({
          message: response.message!,
          type: "success",
          isOpened: true,
        });
      },

      onError: (error) => {
        triggerCompAlert({
          message: getClientErrorMessage(error),
          type: "error",
          isOpened: true,
        });
      },
    });
  };

  return {
    onSubmit,
    ...form,
    region: regionQuery.data,
    isLoading: regionQuery.isLoading,
    isRegionError: regionQuery.isError,
    isUpdating: updateMutation.isPending,
  };
};

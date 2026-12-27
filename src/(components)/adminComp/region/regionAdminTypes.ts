import { Region } from "@/generated/client";
import { UseFormReturn } from "react-hook-form";

export type RegionDataUpdateTypeAdmin = {
  name?: string;
  email?: string | null;
  phone?: string;
  address?: string;
  description?: string;
  website?: string;
  logo?: string;
};

export type RegionFormPropsType = {
  axiosGet: string;
  axiosPatch: string;
};

export type RegionDetailProps = {
  axiosGet: string;
  axiosPatch: string;
  title: string;
};

export type RegionDataUpdateActionType = {
  form: UseFormReturn<RegionDataUpdateTypeAdmin>;
  onSubmit: (value: RegionDataUpdateTypeAdmin) => void;
  isPending: boolean;
  region: Region;
};

export type UpdateRegionResponseAdmin = {
  message: string;
  data: RegionDataUpdateTypeAdmin;
};

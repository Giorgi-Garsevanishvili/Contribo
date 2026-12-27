import { Region } from "@/generated/client";
import api from "@/lib/axios";

export const getRegionAdmin = async (url: string): Promise<Region> => {
  const { data } = await api.get<Region>(url);

  return data;
};

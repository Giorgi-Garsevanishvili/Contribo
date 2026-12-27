import {
  RegionDataUpdateTypeAdmin,
  UpdateRegionResponseAdmin,
} from "@/(components)/adminComp/region/regionAdminTypes";
import api from "@/lib/axios";

export const updateRegionAdmin = async (
  url: string,
  payload: Partial<RegionDataUpdateTypeAdmin>,
): Promise<UpdateRegionResponseAdmin> => {
  const { data } = await api.patch(url, payload);
  return data;
};

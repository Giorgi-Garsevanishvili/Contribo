"use client";

import { FaRegEdit } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import LoadingComp from "@/(components)/generalComp/LoadingComp";
import RegionDetailList from "./RegionDetailsList";
import { useRegionAdminForm } from "./useRegionAdminForm";
import { useState } from "react";
import RegionUpdateAdmin from "./RegionUpdateAdmin";
import Modal from "@/(components)/ui/modal/modal";
import { RegionDetailProps } from "./regionAdminTypes";

function RegionDetailsComp({ title, axiosGet, axiosPatch }: RegionDetailProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { region, isLoading, isRegionError, onSubmit, isUpdating, ...form } =
    useRegionAdminForm({ axiosGet, axiosPatch });

  return (
    <div className="flex w-[95%] md:w-[90%] h-fit flex-col items-center justify-center">
      <div className="flex flex-col md:flex-row gap-3 p-2 w-full md:items-start with items-stretch  justify-center md:justify-start mt-0 m-1 text-white bg-[#434d5f98] rounded-md shadow-md shadow-white ">
        {isLoading ? (
          <LoadingComp />
        ) : isRegionError || !region ? (
          <p className="flex shrink-0 opacity-30 bg-gray-900/80 flex-1 self-stretch ring ring-gray-400 min-w-fit items-center justify-center p-2 rounded-md">
            Unable to load region information.
          </p>
        ) : (
          <div className="flex grow ring ring-gray-400 rounded-md overflow-y-auto overflow-hidden flex-col justify-start items-start relative w-full md:w-fit h-fit">
            <div className="text-md flex items-center justify-between w-full uppercase text-white bg-gray-700 p-3.5 font-medium rounded-md drop-shadow-sm mb-2  shadow-white shadow-sm">
              <h1 className="shrink-0">{title}</h1>
              <Modal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                title="Update Region"
                description="Update your region information."
              >
                <RegionUpdateAdmin
                  region={region}
                  form={form}
                  onSubmit={onSubmit}
                  isPending={isUpdating}
                />
              </Modal>
              <div className="flex flex-row w-fit justify-center items-center">
                <button
                  onClick={() => {
                    form.reset({
                      name: region.name ?? "",
                      logo: region.logo ?? "",
                      email: region.email ?? "",
                      phone: region.phone ?? "",
                      description: region.description ?? "",
                      address: region.address ?? "",
                      website: region.website ?? "",
                    });

                    setIsModalOpen(true);
                  }}
                  className={`btn w-fit p-2 flex grow justify-center items-center rounded-md  m-1 ${
                    isModalOpen ? "bg-amber-500" : "bg-amber-100"
                  }  text-black rounded-md `}
                >
                  {isModalOpen ? (
                    <IoClose size={20} />
                  ) : (
                    <FaRegEdit size={20} />
                  )}
                </button>
              </div>
            </div>
            {region && <RegionDetailList data={region} />}
          </div>
        )}

        <div className="flex shrink-0 opacity-30 bg-gray-900/80 flex-1 self-stretch ring ring-gray-400 min-w-fit items-center justify-center p-2 rounded-md">
          <h3>Announcements Soon!</h3>
        </div>
      </div>
    </div>
  );
}

export default RegionDetailsComp;

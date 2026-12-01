"use client";

import axios from "axios";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaRegEdit } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { IoClose } from "react-icons/io5";
import LoadingComp from "@/(components)/generalComp/LoadingComp";
import RegionRoleSelect from "@/(components)/panelComp/RegionRoleSelect";
import { useCompAlert } from "@/hooks/useCompAlert";
import { getClientErrorMessage } from "@/lib/errors/clientErrors";
import { signOut } from "next-auth/react";
import {
  AllowedUsersWithRelations,
  GeneralDataUpdateType,
  GeneralDataWithRelations,
  RegionDataUpdateType,
  UserDataUpdateType,
} from "@/types/general-types";
import DeleteButton, { DeleteMethod } from "./DeleteButton";

import ListDetailComp from "./ListDetailComp";

import RegionDataUpdate from "./RegionUpdateComp";
import { Region } from "@/generated/client";

const RegionDataUpdateObj = {
  name: "",
  logo: "",
  email: "",
  phone: "",
  description: "",
  address: "",
  website: "",
  status: undefined,
};

const UserDataUpdateObj = {
  regionId: "",
  roleId: [""],
};

const GeneralDataUpdateObj = {
  name: "",
};

type MiniDashDetailsProps =
  | {
      id: string | undefined;
      type: "user";
      axiosGet: string;
      axiosPut: string;
      title: string;
      deleteMethod: DeleteMethod;
    }
  | {
      id: string | undefined;
      type: "general";
      axiosGet: string;
      axiosPut: string;
      title: string;
      deleteMethod: DeleteMethod;
    }
  | {
      id: string | undefined;
      type: "region";
      axiosGet: string;
      axiosPut: string;
      title: string;
      deleteMethod: DeleteMethod;
    };

function MiniDashDetails<
  T extends Region & AllowedUsersWithRelations & GeneralDataWithRelations,
>({ title, axiosGet, axiosPut, type, deleteMethod, id }: MiniDashDetailsProps) {
  const router = useRouter();
  const [data, setData] = useState<T>();

  const [updateUserData, setUpdateUserData] =
    useState<UserDataUpdateType>(UserDataUpdateObj);
  const [updateRegionData, setUpdateRegionData] =
    useState<RegionDataUpdateType>(RegionDataUpdateObj);
  const [updateGeneralData, setUpdateGeneralData] =
    useState<GeneralDataUpdateType>(GeneralDataUpdateObj);

  const dataSwitch = () => {
    if (type === "user") {
      return {
        data: updateUserData,
        clean: () => setUpdateUserData(UserDataUpdateObj),
      };
    }

    if (type === "general") {
      return {
        data: updateGeneralData,
        clean: () => setUpdateGeneralData(GeneralDataUpdateObj),
      };
    }

    if (type === "region") {
      return {
        data: updateRegionData,
        clean: () => setUpdateRegionData(RegionDataUpdateObj),
      };
    }

    throw new Error("Oops! Something went wrong!");
  };

  const switcher = dataSwitch();

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);

  const { triggerCompAlert } = useCompAlert();
  const triggerCompAlertRef = useRef(triggerCompAlert);

  useEffect(() => {
    triggerCompAlertRef.current = triggerCompAlert;
  }, [triggerCompAlert]);

  const fetchData = useCallback(
    async (id: string | undefined) => {
      try {
        const response = await axios.get(`${axiosGet}/${id}`);

        const Data = {
          ...response.data,
          createdAt: new Date(response.data.createdAt),
          updatedAt: response.data.updatedAt
            ? new Date(response.data.updatedAt)
            : null,
        };
        const roleIds = Data.roles?.map((r: { roleId: string }) => r.roleId);
        setUpdateUserData({ regionId: "", roleId: roleIds });
        setData(Data);
        setIsLoading(false);
      } catch (error) {
        triggerCompAlertRef.current({
          message: `${error}`,
          type: "error",
          isOpened: true,
        });
        setIsLoading(false);
        return;
      }
    },
    [axiosGet],
  );

  const updateDataFn = async (e: FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault();
      setIsLoading(true);
      const cleanPayload = Object.fromEntries(
        Object.entries(switcher?.data).filter(
          ([_, value]) => value !== "" && value !== undefined,
        ),
      );

      const res = await axios.put(`${axiosPut}/${id}`, cleanPayload);
      const signOutReq = res.data.requiresSignOut === true;
      if (signOutReq) {
        setTimeout(async () => {
          await signOut({ callbackUrl: "/" });
          return;
        }, 4000);
      }

      fetchData(id);
      triggerCompAlert({
        message: signOutReq
          ? "Your account updated please sign in again!"
          : `${title} Updated`,
        type: signOutReq ? "warning" : "success",
        isOpened: true,
      });
      switcher.clean();
      setIsUpdateOpen(false);
    } catch (error) {
      const errorMsg = getClientErrorMessage(error);
      triggerCompAlert({
        message: errorMsg,
        type: "error",
        isOpened: true,
      });
      setIsLoading(false);
      return;
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchData(id);
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [id, fetchData]);

  return (
    <div className="flex flex-col items-center m-0.5 justify-center">
      <div className="flex flex-col w-88 h-112 items-start justify-center mt-0 m-1 text-white bg-[#434d5f98] rounded-md shadow-md shadow-white ">
        {isLoading ? (
          <LoadingComp />
        ) : (
          <div className="flex overflow-y-auto overflow-hidden flex-col justify-start items-center relative w-full h-full">
            <div className="text-md flex items-center justify-between w-full uppercase text-white bg-gray-700 p-3.5 font-medium rounded-md drop-shadow-sm mb-2  shadow-white shadow-sm">
              <h1>{title}</h1>
            </div>
            {data ? (
              type === "user" ? (
                <ListDetailComp type={type} data={data} />
              ) : type === "general" ? (
                <ListDetailComp type={type} data={data} />
              ) : type === "region" ? (
                <ListDetailComp type={type} data={data} />
              ) : (
                "Oops! Something is Missing in MiniComp Details"
              )
            ) : (
              <>
                <div>
                  <h3>Failed to fetch!</h3>
                </div>
              </>
            )}
            <div className="flex flex-row w-full justify-center items-center">
              <div className="flex grow bg-red-900 rounded-md">
                <DeleteButton
                  id={data?.id}
                  value={data?.name}
                  method={deleteMethod}
                  onDelete={() =>
                    setTimeout(() => {
                      router.push("/console");
                    }, 500)
                  }
                />
              </div>

              <button
                onClick={() => setIsUpdateOpen(!isUpdateOpen)}
                className={`btn p-2 flex grow justify-center items-center rounded-md  m-1 ${
                  isUpdateOpen ? "bg-amber-500" : "bg-amber-100"
                }  text-black rounded-md `}
              >
                {isUpdateOpen ? <IoClose size={20} /> : <FaRegEdit size={20} />}
              </button>
            </div>

            <form
              onSubmit={updateDataFn}
              className={`flex bg-gray-800/70 flex-col w-full border-gray-900/80 rounded-b-none rounded-lg mb-0 m-2 pt-0 p-2.5 ${
                isUpdateOpen
                  ? "opacity-100 pointer-events-auto visible"
                  : "opacity-0 pointer-events-none hidden"
              } items-center justify-center flex-col`}
            >
              <label className="flex items-center justify-center shadow-sm shadow-white/70 rounded-b-2xl mt-0 p-1 px-10 mb-2">
                Update Form
              </label>
              {type === "user" ? (
                <RegionRoleSelect
                  user={updateUserData}
                  action={setUpdateUserData}
                />
              ) : type === "region" ? (
                <RegionDataUpdate action={setUpdateRegionData} />
              ) : type === "general" ? (
                <>
                  <div className="flex w-full">
                    <input
                      value={updateGeneralData.name}
                      onChange={(e) =>
                        setUpdateGeneralData({
                          ...updateGeneralData,
                          name: e.target.value,
                        })
                      }
                      className="input-def flex w-full"
                      placeholder="Enter New Name"
                      type="text"
                    />
                  </div>
                </>
              ) : null}

              <button
                type="submit"
                disabled={
                  !Object.values(switcher.data).some(
                    (value) => value !== "" && value !== undefined,
                  )
                }
                className={`flex btn text-[#ffffff]  bg-[#48765b] p-1.5 mt-3 mb-0 rounded-md w-full items-center justify-center`}
              >
                Update {title}
              </button>
            </form>
          </div>
        )}

        <Link
          href={"/console"}
          replace
          className="flex btn w-full ease-in-out duration-300 rounded-t-none transition items-center justify-center m-0 rounded-b-md p-1.5 bg-black"
        >
          Back To List
        </Link>
      </div>
    </div>
  );
}

export default MiniDashDetails;

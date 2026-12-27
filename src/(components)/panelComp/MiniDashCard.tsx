"use client";

import axios from "axios";
import React, {
  BaseSyntheticEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import LoadingComp from "@/(components)/generalComp/LoadingComp";
import Alerts, {
  AlertObj,
  AlertType,
  triggerAlert,
} from "@/(components)/generalComp/Alerts";
import { getClientErrorMessage } from "@/lib/errors/clientErrors";
import CreationComponent, {
  AddDataObj,
  DataAddType,
  UserAddObj,
  UserAddType,
} from "./CreationComp";
import ListComp from "./ListComp";
import { DeleteMethod } from "./DeleteButton";
import useRegionRole from "@/hooks/useRegionRole";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { IoMdAdd } from "react-icons/io";

type MiniCompProps = {
  axiosPost: string;
  axiosGet: string;
  title: string;
  searchKey: string;
  type: "user" | "general" | "roles" | "regions";
  detailPage: string;
  deleteMethod: DeleteMethod;
};

export type FilteredDataType = {
  name: string;
  email?: string;
  id: string;
  createdAt: Date;
  updatedAt: Date | null;
};

function MiniDashCard<U extends UserAddType | DataAddType>({
  axiosPost,
  title,
  axiosGet,
  searchKey,
  type,
  detailPage,
  deleteMethod,
}: MiniCompProps) {
  const [data, setData] = useState<[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const dataClear = () => {
    if (type === "user") {
      return UserAddObj as U;
    } else if (type === "general" || type === "regions" || type === "roles") {
      return AddDataObj as U;
    }
    return {} as U;
  };
  const [dataAdd, setDataAdd] = useState<U>(dataClear);
  const [alert, setAlert] = useState<AlertType>(AlertObj);
  const [searchTerm, setSearchTerm] = useState("");
  const { regions, roles, refetchRegions, refetchRoles, loadingHook } =
    useRegionRole();

  const [openCreation, setOpenCreation] = useState(false);
  const refetchRegionsRef = useRef(refetchRegions);
  const refetchRolesRef = useRef(refetchRoles);

  useEffect(() => {
    refetchRegionsRef.current = refetchRegions;
    refetchRolesRef.current = refetchRoles;
  }, [refetchRegions, refetchRoles]);

  useEffect(() => {
    if (!alert.isOpened) return;

    const timeoutId = setTimeout(
      () => setAlert((prev) => ({ ...prev, isOpened: false })),
      4500,
    );

    return () => clearTimeout(timeoutId);
  }, [alert.isOpened]);

  const createFunction = async (e: BaseSyntheticEvent) => {
    try {
      e.preventDefault();

      if (Object.values(dataAdd).some((value) => value === "")) {
        triggerAlert({
          message: "All fields are required",
          type: "warning",
          isOpened: true,
          setState: setAlert,
        });
        return;
      }

      setIsLoading(true);
      e.preventDefault();

      await axios.post(`${axiosPost}`, dataAdd);
      setIsLoading(false);
      triggerAlert({
        message: `${title.toUpperCase()} Added`,
        type: "success",
        isOpened: true,
        setState: setAlert,
      });
      fetchData();
      setDataAdd(dataClear);
    } catch (error) {
      const errorMessage = getClientErrorMessage(error);
      setIsLoading(false);
      setDataAdd(dataClear);
      triggerAlert({
        message: errorMessage,
        type: "error",
        isOpened: true,
        setState: setAlert,
      });

      return;
    }
  };

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);

      if (type === "general" || type === "user") {
        setData([]);
        const data = await axios.get<[]>(`${axiosGet}`);
        setData(data.data);
      }

      if (type === "regions") {
        refetchRegionsRef.current();
      }

      if (type === "roles") {
        refetchRolesRef.current();
      }
      setIsLoading(false);
    } catch (error) {
      const errorMessage = getClientErrorMessage(error);
      setIsLoading(false);

      triggerAlert({
        message: errorMessage,
        type: "error",
        isOpened: true,
        setState: setAlert,
      });
      return;
    }
  }, [axiosGet, setAlert, type]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const DataDef =
    type === "regions" && regions && regions.length > 0
      ? regions
      : type === "roles" && roles && roles.length > 0
        ? roles
        : data && data.length > 0
          ? data
          : null;

  const filteredData =
    DataDef !== null &&
    DataDef.filter((item) => {
      const value = item[searchKey as keyof typeof item];

      if (typeof value !== "string") return false;

      return searchTerm === ""
        ? true
        : value.toLowerCase().includes(searchTerm.toLowerCase());
    });

  return (
    <div className="flex flex-col items-center m-0.5 justify-center">
      <div className="flex w-88 h-112 items-start justify-center mt-0 m-1 text-white bg-gray-600/90 rounded-md shadow-sm shadow-white ">
        {isLoading ||
        (loadingHook && type === "regions") ||
        (loadingHook && type === "roles") ? (
          <LoadingComp />
        ) : (
          <div className="flex flex-col justify-between items-center relative w-full h-full">
            <div className="text-md flex items-center justify-between w-full uppercase text-white bg-gray-900 p-2 font-medium rounded-md drop-shadow-sm shadow-white shadow-sm">
              <h1>{title}</h1>
              <div
                onClick={() => setOpenCreation((prev) => !prev)}
                className="btn m-0 px-2 py-0.5 select-none duration-200 rounded-md bg-transparent"
              >
                {openCreation ? (
                  <h3 className="flex justify-center items-center bg-red-900 p-1 rounded-md">
                    close
                  </h3>
                ) : (
                  <h3 className="flex bg-amber-700 justify-center items-center p-1 rounded-md">
                    add {<IoMdAdd className="ml-2" size={20} />}
                  </h3>
                )}
              </div>
            </div>
            <div className="flex w-full items-center justify-center">
              <HiMagnifyingGlass size={22} className="ml-2" />
              <input
                className="flex w-full input-def"
                type="text"
                name="search"
                placeholder={`Find by ${String(searchKey)}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-start justify-start mb-1 p-1 w-full h-full px-3  overflow-y-auto overflow-hidden">
              <ul className="flex flex-col grow gap-2 items-start justify-center">
                {type === "user" ? (
                  <ListComp
                    deleteMethod={deleteMethod}
                    detailPage={detailPage}
                    fetchData={fetchData}
                    title={title}
                    type={type}
                    filteredData={filteredData as FilteredDataType[]}
                  />
                ) : type === "general" ? (
                  <ListComp
                    deleteMethod={deleteMethod}
                    detailPage={detailPage}
                    fetchData={fetchData}
                    title={title}
                    type={type}
                    filteredData={filteredData as FilteredDataType[]}
                  />
                ) : type === "roles" ? (
                  <ListComp
                    deleteMethod={deleteMethod}
                    detailPage={detailPage}
                    fetchData={fetchData}
                    title={title}
                    type={type}
                    filteredData={filteredData as FilteredDataType[]}
                  />
                ) : type === "regions" ? (
                  <ListComp
                    deleteMethod={deleteMethod}
                    detailPage={detailPage}
                    fetchData={fetchData}
                    title={title}
                    type={type}
                    filteredData={filteredData as FilteredDataType[]}
                  />
                ) : null}
              </ul>
            </div>
            <Alerts
              message={alert.message}
              type={alert.type}
              isOpened={alert.isOpened}
            />
            {type === "user" ? (
              <CreationComponent
                openTrigger={openCreation}
                dataAdd={dataAdd as UserAddType}
                setDataAdd={
                  setDataAdd as React.Dispatch<
                    React.SetStateAction<UserAddType>
                  >
                }
                onSubmit={createFunction}
                CompTitle={title}
                type="user"
              />
            ) : type === "general" ? (
              <CreationComponent
                openTrigger={openCreation}
                dataAdd={dataAdd as DataAddType}
                setDataAdd={
                  setDataAdd as React.Dispatch<
                    React.SetStateAction<DataAddType>
                  >
                }
                onSubmit={createFunction}
                CompTitle={title}
                type="general"
              />
            ) : type === "regions" ? (
              <CreationComponent
                openTrigger={openCreation}
                dataAdd={dataAdd as DataAddType}
                setDataAdd={
                  setDataAdd as React.Dispatch<
                    React.SetStateAction<DataAddType>
                  >
                }
                onSubmit={createFunction}
                CompTitle={title}
                type="general"
              />
            ) : type === "roles" ? (
              <CreationComponent
                openTrigger={openCreation}
                dataAdd={dataAdd as DataAddType}
                setDataAdd={
                  setDataAdd as React.Dispatch<
                    React.SetStateAction<DataAddType>
                  >
                }
                onSubmit={createFunction}
                CompTitle={title}
                type="general"
              />
            ) : (
              "Props are missing to display add component!"
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MiniDashCard;

import Image from "next/image";
import { Region } from "@/generated/client";

function RegionDetailList({ data }: { data: Region }) {
  const websiteUrl = data.website
    ? /^https?:\/\//i.test(data.website)
      ? data.website
      : `https://${data.website}`
    : null;
  return (
    <div className="flex gap-5 p-2 flex-col md:flex-row w-fit h-fit items-start justify-center">
      <ul className="flex shrink-0 w-fit justify-start overflow-hidden">
        <div className="flex w-fit p-2 flex-col md:flex-row items-start justify-start gap-5">
          <div className="flex bg-accent shrink-0 text-black rounded-sm mb-2 p-1 w-full md:w-fit md:h-full items-center justify-center">
            {data.logo && data.logo.length > 5 ? (
              <Image
                priority
                width={30}
                height={30}
                src={data.logo?.trim()}
                alt="Section Logo"
                className="rounded-2xl w-auto h-20"
              />
            ) : (
              "Logo Will Appear Here!"
            )}
          </div>
          <div className="flex  gap-5">
            <ul className="flex w-fit shrink-0 gap-2">
              <ul className="flex flex-col gap-2">
                <li>
                  Name: <span className="text-blue-300">{data.name}</span>
                </li>
                <li className="flex gap-0.5">
                  Email:{" "}
                  {data.email ? (
                    <a
                      href={`mailto:${data.email}`}
                      className="text-blue-300 hover:underline"
                    >
                      {data.email}
                    </a>
                  ) : (
                    "—"
                  )}
                  <span className="text-xs text-gray-300">↗</span>
                </li>
                <li className="flex gap-0.5">
                  Phone:{" "}
                  {data.phone ? (
                    <a
                      href={`tel:${data.phone.replace(/[^\d+]/g, "")}`}
                      className="text-blue-300 hover:underline"
                    >
                      {data.phone}
                    </a>
                  ) : (
                    "—"
                  )}
                  <span className="text-xs text-gray-300">↗</span>
                </li>
                <li className="flex gap-0.5">
                  Address:{" "}
                  {data.address ? (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-300 hover:underline"
                    >
                      {data.address}
                    </a>
                  ) : (
                    "—"
                  )}
                  <span className="text-xs text-gray-300">↗</span>
                </li>
              </ul>
            </ul>
            <ul className="flex shrink-0 w-fit flex-col gap-2">
              <li className="flex gap-0.5">
                Website:{" "}
                {websiteUrl ? (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-300 hover:underline"
                  >
                    {data.website}
                  </a>
                ) : (
                  "—"
                )}
                <span className="text-xs text-gray-300">↗</span>
              </li>
              <li>
                Status: <span className="text-blue-300">{data.status}</span>
              </li>
              <li>
                Created At:{" "}
                <span className="text-blue-300">
                  {new Date(data.createdAt).toLocaleDateString()}
                </span>
              </li>
              <li>
                Updated At:{" "}
                <span className="text-blue-300">
                  {(data.updatedAt &&
                    new Date(data.updatedAt).toLocaleDateString()) ||
                    "Not Updated"}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </ul>
      {data.description && (
        <li>
          Description:{" "}
          <span className="text-blue-300 text-wrap">
            {data.description || "—"}
          </span>
        </li>
      )}
    </div>
  );
}

export default RegionDetailList;

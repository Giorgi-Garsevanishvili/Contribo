"use client";
import { useAppInfo } from "@/hooks/useAppInfo";
import Link from "next/link";

function Footer() {
  const { releaseName } = useAppInfo();
  return (
    <footer className="flex justify-center bg-transparent  overflow-hidden h-auto w-vw p-4 m-0">
      <div className="text-center items-center flex flex-col m-0">
        <div className="flex w-full p-0 my-1.5 flex-col items-center justify-center">
          <h3
            className={`flex p-1 shadow text-[10px] shadow-gray-200/60 px-5 rounded-t-md font-light  bg-gray-800 text-white w-fit items-center justify-center`}
          >
            {releaseName} Workspace
          </h3>
          <h1 className="orbitron px-7 w-full py-0.5 md:rounded-lg rounded-sm  bg-gray-100/85 md:px-0  text-lg font-bold text-[#34495e] inline-block select-none relative">
            <Link
              target="_blank"
              className="dev-link"
              href="https://qirvex.dev/"
            >
              Qirvex{" "}
              <span className="text-xs absolute font-bold text-[#2980b9]">
                ™
              </span>
            </Link>
          </h1>
        </div>
        <div className="md:flex flex-col justify-center hidden p-0 m-0">
          <p className="orbitron text-xs text-[#7f8c8d] select-none m-0">
            Precision in Every Build.
          </p>
          <p className="orbitron text-xs text-[#7f8c8d] m-0.5 select-none">
            by
            <Link
              className="text-xs text-[#2980b9] font-medium select-none no-underline hover:text-[#3498db] hover:underline ml-1"
              href="https://github.com/Giorgi-Garsevanishvili"
              target="_blank"
            >
              Giorgi Garsevanishvili
            </Link>
          </p>
          <div className="mt-1 flex items-center justify-center gap-2 text-[11px] tracking-wide text-slate-500">
            <Link
              href="/licenses"
              className="transition-colors hover:text-slate-300 hover:underline hover:underline-offset-4"
            >
              Open-source licences
            </Link>
          </div>
          {/* <p className="orbitron text-xs font-medium text-[#7f8c8d] m-1.5 select-none">
          &copy; <span>{date.getFullYear()}</span> All Rights Reserved
        </p> */}
        </div>
      </div>
    </footer>
  );
}
export default Footer;

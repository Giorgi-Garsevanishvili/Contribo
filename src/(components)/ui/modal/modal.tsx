"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ReactNode } from "react";
import { IoClose } from "react-icons/io5";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: ReactNode;
};

export default function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 bg-gray-800/50 backdrop-blur-xs
          data-[state=open]:animate-in
          data-[state=closed]:animate-out
          data-[state=closed]:fade-out-0
          data-[state=open]:fade-in-0"
        />

        <Dialog.Content
          className="fixed flex  flex-col gap-2 items-center justify-center left-1/2 top-1/2 z-50
            w-full max-w-lg
            -translate-x-1/2 -translate-y-1/2"
        >
          <div className="flex border bg-cyan-950 w-fit rounded-md text-white md:w-full border-gray-400/40 items-center p-2 gap-1 justify-between">
            <div className="border-4 h-9 flex w-1 border-cyan-500"></div>
            <div className="flex select-none grow gap-0.5 items-start justify-center p-1 flex-col w-fit shrink-0">
              <Dialog.Title className="uppercase font-bold text-lg leading-6">
                {title}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-gray-300 italic">
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="cursor-pointer items-center flex justify-end sticky w-fit"
              >
                <IoClose size={22} />
              </button>
            </Dialog.Close>
          </div>
          <div className="bg-cyan-950 md:w-full overflow-y-scroll no-scrollbar h-fit max-h-[85%] shadow-md shadow-gray-400 border border-gray-700 w-[90%] gap-3 items-center justify-start flex flex-col text-white relative rounded-md p-2">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

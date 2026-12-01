"use client";

import PositionHistoryListVolunteer from "@/(components)/userComp/myPositionHistoryComps/PositionHistoryListVolunteer";

function User() {
  return (
    <div className="flex w-full items-center m-0 p-2 md:p-0 md:w-[80%] justify-center flex-col">
      <PositionHistoryListVolunteer fetchUrl={`/api/user/myPositionHistory`} />
    </div>
  );
}
export default User;

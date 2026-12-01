"use client";

import RatingRecordsListVolunteer from "@/(components)/userComp/myRatingRecordsComps/RatingRecordsListVolunteer";

function User() {
  return (
    <div className="flex w-full items-center m-0 p-2 md:p-0 md:w-[80%] justify-center flex-col">
      <RatingRecordsListVolunteer fetchUrl={`/api/user/myRatingHistory`} />
    </div>
  );
}
export default User;

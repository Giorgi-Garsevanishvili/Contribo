"use client";

import FeedbacksListAdmin from "@/(components)/adminComp/eventFeedbacks/FeedbacksListAdmin";

function hrCasePageAdmin() {
  return (
    <div className="flex items-center m-0 md:p-0 p-2 w-full md:w-[80%] justify-center flex-col">
      <FeedbacksListAdmin fetchUrl={`/api/admin/eventFeedbacks`} />
    </div>
  );
}
export default hrCasePageAdmin;

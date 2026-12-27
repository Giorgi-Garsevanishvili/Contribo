import AllowedStats from "@/(components)/adminComp/AllowedStats";
import LiveEvents from "@/(components)/adminComp/Events/LiveEvents";
import UpcomingEvents from "@/(components)/adminComp/Events/UpcomingEvents";
import EventStats from "@/(components)/adminComp/EventStats";
import HrWarningStats from "@/(components)/adminComp/HrWarningStats";
import JoinStats from "@/(components)/adminComp/JoinStats";
import RegionDetailsComp from "@/(components)/adminComp/region/RegionDetailsComp";
import UserStats from "@/(components)/adminComp/UserStats";

function Admin() {
  return (
    <div className="flex flex-col flex-wrap w-full p-2 md:p-0 items-center my-3 justify-start gap-1">
      <RegionDetailsComp
        title="My Region"
        axiosGet="/admin/regions"
        axiosPatch="/admin/regions"
      />
      <div className="flex duration-300 transition-all ease-out flex-col w-full md:w-[80%] md:flex-row items-center justify-center gap-1">
        <UserStats />
        <JoinStats />
        <EventStats />
        <HrWarningStats />
        <AllowedStats />
      </div>
      <div className="flex flex-col w-full md:w-[80%] items-center justify-center">
        <LiveEvents />
        <UpcomingEvents />
      </div>
    </div>
  );
}
export default Admin;

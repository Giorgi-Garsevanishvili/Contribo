import { RegionDataUpdateActionType } from "./regionAdminTypes";

function RegionUpdateAdmin({
  onSubmit,
  form,
  isPending,
  region,
}: RegionDataUpdateActionType) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = form;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex w-full items-center justify-center flex-row"
    >
      <div className="flex flex-col items-center justify-between w-[98%] p-1">
        <input
          type="text"
          placeholder={region.name}
          className="flex w-full h-10 input-def"
          {...register("name")}
        />
        {errors.name && <p>{errors.name.message}</p>}
        <input
          type="email"
          placeholder={region.email || "Add Email"}
          className="flex w-full h-10 input-def"
          {...register("email")}
        />
        {errors.email && <p>{errors.email.message}</p>}
        <input
          type="text"
          placeholder={region.phone || "Add Phone"}
          className="flex w-full h-10 input-def"
          {...register("phone")}
        />
        {errors.phone && <p>{errors.phone.message}</p>}
        <input
          type="text"
          placeholder={region.address || "Add Address"}
          className="flex w-full h-10 input-def"
          {...register("address")}
        />
        {errors.address && <p>{errors.address.message}</p>}
        <input
          type="text"
          placeholder={region.description || "Add Description"}
          className="flex w-full h-10 input-def"
          {...register("description")}
        />
        {errors.description && <p>{errors.description.message}</p>}
        <input
          type="text"
          placeholder={region.website || "Add Website Link"}
          className="flex w-full h-10 input-def"
          {...register("website")}
        />
        {errors.website && <p>{errors.website.message}</p>}
        <input
          type="text"
          placeholder={region.logo || "Add Logo Link"}
          className="flex w-full h-10 input-def"
          {...register("logo")}
        />
        {errors.logo && <p>{errors.logo.message}</p>}

        <button
          className="btn bg-green-700"
          disabled={!isDirty || isPending}
          type="submit"
        >
          {isPending ? "Updating..." : "Update Region"}
        </button>
      </div>
    </form>
  );
}

export default RegionUpdateAdmin;

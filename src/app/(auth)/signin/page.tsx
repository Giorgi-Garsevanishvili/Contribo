import SignInForm from "@/(components)/authComp/SignInForm";
import Footer from "@/(components)/generalComp/Footer";

function page() {
  return (
    <div className="flex flex-col min-h-dvh">
      <div className="flex flex-col grow transition-all duration-200 md:flex-row justify-center items-center min-h-full">
        <section className="flex ">
          <SignInForm showLogo={true} />
        </section>
      </div>
      <Footer />
    </div>
  );
}

export default page;

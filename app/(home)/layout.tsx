import MaxWidthWrapper from "@/components/maxwidth-wrapper";
import Navbar from "./_components/navbar";
import Footer from "./_components/footer";

function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        backgroundImage:
          "radial-gradient(120% 120% at 50% 0%, hsl(var(--background)) 50%, hsl(var(--primary)))",
      }}
      className="flex flex-col w-full min-h-screen"
    >
      <MaxWidthWrapper>
        <Navbar />
      </MaxWidthWrapper>
      <div className="flex-1 flex flex-col justify-center">{children}</div>
      <MaxWidthWrapper>
        <Footer />
      </MaxWidthWrapper>
    </main>
  );
}

export default HomeLayout;

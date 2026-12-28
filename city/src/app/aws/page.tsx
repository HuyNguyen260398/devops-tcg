import type { Metadata } from "next";
import { CityShell } from "@/components/CityShell";
import { AWS_NAME, AWS_TAGLINE } from "@/towns/aws/place";
import { QUARTERS } from "@/towns/aws/services";

const services = QUARTERS.flatMap(({ services }) => services);

export const metadata: Metadata = {
  title: AWS_NAME,
  description: `${services.length} AWS services as buildings in a city, a quarter for each kind.`,
  alternates: { canonical: "/aws/" },
  // Until the city opens to everybody.
  robots: { index: false },
};

// The map, opened on the second city.
export default function CloudCityPage() {
  return (
    <CityShell
      arrival={{
        id: null,
        preview: (
          <>
            <h2 className="text-2xl font-bold">{AWS_NAME}</h2>
            <p className="text-sm">
              {AWS_TAGLINE}: {services.length} buildings in {QUARTERS.length}{" "}
              quarters.
            </p>
          </>
        ),
      }}
    />
  );
}

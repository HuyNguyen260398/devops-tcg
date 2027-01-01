import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CHECKED } from "@/towns/aws/cards";
import cards from "@/towns/aws/cards.json";
import { QUARTERS } from "@/towns/aws/services";
import CloudCityPage, { metadata } from "./page";
import ServicePage, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from "./[id]/page";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
const s3 = cards.find(({ id }) => id === "aws/s3")!;

describe("a service's page", () => {
  it("is built for every service and no others", () => {
    const ids = generateStaticParams().map(({ id }) => id);
    expect(ids.map((id) => `aws/${id}`)).toEqual(cards.map(({ id }) => id));
    expect(dynamicParams).toBe(false);
    expect(generateMetadata({ params: { id: "nope" } })).toEqual({});
    expect(() =>
      renderToString(<ServicePage params={{ id: "nope" }} />),
    ).toThrow("NEXT_NOT_FOUND");
  });

  it("is titled after its service", () => {
    expect(generateMetadata({ params: { id: "s3" } })).toEqual({
      title: "S3 · Cloud City",
      description: s3.definition,
      alternates: { canonical: "/aws/s3/" },
    });
  });

  it("is for search engines once its quarter has been checked", () => {
    const listed = (id: string) =>
      generateMetadata({ params: { id: id.slice("aws/".length) } }).robots ===
      undefined;
    expect(generateMetadata({ params: { id: "workspaces" } }).robots).toEqual({
      index: false,
    });
    QUARTERS.forEach(({ id, services }) =>
      services.forEach((service) =>
        expect(listed(service.id)).toBe(CHECKED.has(id)),
      ),
    );
    expect(cards.filter(({ id }) => listed(id))).toHaveLength(230);
  });

  it("can be read before any script has run", () => {
    document.body.innerHTML = renderToString(
      <ServicePage params={{ id: "s3" }} />,
    );
    expect(document.querySelector("h1")).toHaveTextContent("Cloud City");
    const said = document.querySelector("article")!;
    [
      "S3",
      s3.name,
      "Storage",
      s3.definition,
      ...s3.keywords,
      ...s3.components.map(({ description }) => description),
      ...s3.howItWorks.map(({ description }) => description),
    ].forEach((words) => expect(said).toHaveTextContent(words));
    expect(said).not.toHaveTextContent("Not yet checked");
    expect(said.querySelector("a")).toHaveAttribute("href", s3.url);
    // The map behind it is not there for anybody yet.
    expect(
      document.querySelector(".city-view")!.closest("[inert]"),
    ).not.toBeNull();
  });

  it("says when a service's quarter has not been checked yet", () => {
    document.body.innerHTML = renderToString(
      <ServicePage params={{ id: "workspaces" }} />,
    );
    expect(document.querySelector("article")).toHaveTextContent(
      "Not yet checked against Amazon’s pages.",
    );
  });
});

describe("Cloud City's own page", () => {
  it("says what the city is, and is for search engines", () => {
    expect(metadata).toMatchObject({
      title: "Cloud City",
      alternates: { canonical: "/aws/" },
    });
    expect(metadata.robots).toBeUndefined();
    document.body.innerHTML = renderToString(<CloudCityPage />);
    expect(document.querySelector(".arrival")).toHaveTextContent(
      /a guide to AWS services.*282/i,
    );
  });
});

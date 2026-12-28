import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import StartPage from "./page";

test("start page shows the project name as its heading", () => {
  const html = renderToStaticMarkup(<StartPage />);

  expect(html).toContain("<h1>Prisma</h1>");
});

test("start page explains what Prisma does for the reader", () => {
  const html = renderToStaticMarkup(<StartPage />);

  expect(html).toContain("zu jedem Satz die Quelle");
});

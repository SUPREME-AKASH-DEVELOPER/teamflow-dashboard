import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Pages } from "./App";

export { PAGES, SITE } from "./pages";
export const render = (path: string) =>
  renderToString(
    <StaticRouter location={path}>
      <Pages />
    </StaticRouter>,
  );

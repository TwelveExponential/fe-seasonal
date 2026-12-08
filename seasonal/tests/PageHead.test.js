import { render, waitFor } from "@testing-library/react";
import initHeadManager from "next/dist/client/head-manager";
import { HeadManagerContext } from "next/dist/shared/lib/head-manager-context.shared-runtime";
import PageHead from "../components/PageHead.js";

test("updates the title and description when navigating between pages", async () => {
  const headManager = initHeadManager();
  const { rerender } = render(
    <HeadManagerContext.Provider value={headManager}>
      <PageHead title="Credits" description="Credits page" />
    </HeadManagerContext.Provider>
  );

  await waitFor(() => {
    expect(document.title).toBe("Seasonal - Credits");
    expect(document.querySelector('meta[name="description"]').content).toBe("Credits page");
  });

  rerender(
    <HeadManagerContext.Provider value={headManager}>
      <PageHead title="About" description="About page" />
    </HeadManagerContext.Provider>
  );
  await waitFor(() => {
    expect(document.title).toBe("Seasonal - About");
    expect(document.querySelector('meta[name="description"]').content).toBe("About page");
  });

  rerender(
    <HeadManagerContext.Provider value={headManager}>
      <PageHead description="Home page" />
    </HeadManagerContext.Provider>
  );
  await waitFor(() => {
    expect(document.title).toBe("Seasonal");
    expect(document.querySelector('meta[name="description"]').content).toBe("Home page");
  });
});

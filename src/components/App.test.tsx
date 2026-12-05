import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { getAllMeetingsForYear } from "../api/meeting";

vi.mock("../api/meeting", () => ({
  getAllMeetingsForYear: vi.fn(() => Promise.resolve([])),
}));

const renderApp = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <App />
    </QueryClientProvider>,
  );

test("renders the navbar brand and loads the latest season", async () => {
  renderApp();
  expect(screen.getByText("F1 Race Results")).toBeInTheDocument();
  await waitFor(() =>
    expect(getAllMeetingsForYear).toHaveBeenCalledWith("2026"),
  );
});

test("switching season loads that season's meetings", async () => {
  const user = userEvent.setup();
  renderApp();
  await user.click(screen.getByRole("button", { name: "Season" }));
  await user.click(await screen.findByRole("button", { name: "2024" }));
  await waitFor(() =>
    expect(getAllMeetingsForYear).toHaveBeenCalledWith("2024"),
  );
});

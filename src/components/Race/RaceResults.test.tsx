import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import PodiumDisplay from "./PodiumDisplay";
import RaceResultStack from "./RaceResultStack";
import { getAllDriversInSession } from "../../api/driver";
import { IDriver, IPosition } from "../../types";

vi.mock("../../api/driver", () => ({
  getAllDriversInSession: vi.fn(),
}));

const position = (place: number, driver_number: number): IPosition => ({
  date: "",
  parsed_date: 0,
  driver_number,
  meeting_key: 1,
  position: place,
  session_key: 100,
});

const raceResult = [position(1, 12), position(2, 1), position(3, 81)];

const renderWithQueryClient = (ui: ReactNode) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {ui}
    </QueryClientProvider>,
  );

test("podium shows driver names when drivers load", async () => {
  vi.mocked(getAllDriversInSession).mockResolvedValue([
    { driver_number: 12, broadcast_name: "K ANTONELLI" },
    { driver_number: 1, broadcast_name: "L NORRIS" },
    { driver_number: 81, broadcast_name: "O PIASTRI" },
  ] as IDriver[]);
  renderWithQueryClient(<PodiumDisplay raceResult={raceResult} />);
  expect(await screen.findByText("P1: K ANTONELLI")).toBeInTheDocument();
  expect(screen.getByText("P3: O PIASTRI")).toBeInTheDocument();
});

test("podium falls back to car numbers when the drivers request fails", async () => {
  vi.mocked(getAllDriversInSession).mockRejectedValue(
    new Error("Request failed with status code 429"),
  );
  renderWithQueryClient(<PodiumDisplay raceResult={raceResult} />);
  expect(await screen.findByText("P1: #12")).toBeInTheDocument();
  expect(screen.getByText("P2: #1")).toBeInTheDocument();
  expect(screen.getByText("P3: #81")).toBeInTheDocument();
});

test("full result list falls back to car numbers when the drivers request fails", async () => {
  vi.mocked(getAllDriversInSession).mockRejectedValue(
    new Error("Request failed with status code 429"),
  );
  renderWithQueryClient(<RaceResultStack raceResult={raceResult} />);
  expect(await screen.findByText("P1: #12")).toBeInTheDocument();
  expect(screen.getByText("P3: #81")).toBeInTheDocument();
});

test("full result list renders nothing when there are no positions", () => {
  const { container } = renderWithQueryClient(
    <RaceResultStack raceResult={[]} />,
  );
  expect(container).toHaveTextContent("");
});

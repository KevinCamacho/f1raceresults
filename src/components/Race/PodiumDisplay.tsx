import { FC } from "react";
import { IPosition } from "../../types";
import Stack from "react-bootstrap/Stack";
import FinishBadge, {
  getFinishBadgeLoadingState,
} from "./FinishBadge/FinishBadge";
import { useDrivers } from "../../hooks/useDriver";

const PodiumDisplay: FC<{ raceResult: IPosition[] }> = ({ raceResult }) => {
  const { data: drivers, isFetching } = useDrivers(
    raceResult[0]?.session_key ?? 0,
  );

  if (isFetching) {
    return getPodiumDisplayLoadingState();
  }

  return (
    <Stack gap={2}>
      {raceResult.slice(0, 3).map((position: IPosition, index: number) => (
        <FinishBadge
          key={`podium${position.session_key}${position.driver_number}`}
          finishingPosition={index + 1}
          driver={drivers?.find(
            (x) => x.driver_number === position.driver_number,
          )}
          driverNumber={position.driver_number}
        />
      ))}
    </Stack>
  );
};

export default PodiumDisplay;

export const getPodiumDisplayLoadingState = () => {
  return (
    <Stack gap={2}>
      {getFinishBadgeLoadingState()}
      {getFinishBadgeLoadingState()}
      {getFinishBadgeLoadingState()}
    </Stack>
  );
};

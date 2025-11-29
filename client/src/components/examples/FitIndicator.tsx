import { FitIndicator } from "../FitIndicator";

export default function FitIndicatorExample() {
  return (
    <div className="flex flex-wrap gap-4">
      <FitIndicator percentage={95} />
      <FitIndicator percentage={75} />
      <FitIndicator percentage={45} />
    </div>
  );
}

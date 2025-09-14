import { ExchangeRate } from "@/lib/types";

interface ExchangeRateDisplayProps {
  data: ExchangeRate;
}

export const ExchangeRateDisplay = ({ data }: ExchangeRateDisplayProps) => {
  const { value, id, basePair, timestamp } = data;
  
  let formattedRate;
  try {
    formattedRate = parseFloat(value).toLocaleString(undefined, {
      style: 'currency',
      currency: basePair,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } catch (error) {
    // Fallback for unrecognized currency codes
    formattedRate = `${parseFloat(value).toLocaleString()} ${basePair}`;
  }


  return (
    <div className="w-[450px] space-y-4">
      <div>
        <h3 className="text-base font-semibold">
          Current Exchange Rate
        </h3>
        <p className="text-sm text-gray-300">
          As of {new Date(timestamp).toLocaleString()}
        </p>
      </div>
      <div className="p-4 bg-black/20 rounded-lg text-center">
        <p className="text-2xl font-bold">
          1 {id} = {formattedRate}
        </p>
      </div>
    </div>
  );
};
import { useEffect, useState } from "react";
import { pharmacyService } from "../api/pharmacy";
import { type Pharmacy } from "../types/Pharmacy";

export const useAvailableMedications = (searchName?: string) => {
  const [data, setData] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = searchName
        ? await pharmacyService.searchAvailableMedications(searchName)
        : await pharmacyService.getAvailableMedications();
      setData(res.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch available medications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchName]);

  return { data, loading, error, refetch: fetchData };
};

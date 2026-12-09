import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";

/*
  loads data from one API path when the component mounts
  loads again if the path or token changes
  returns { data, setData, loading, error }
  
  initialData is what `data` is before the request finishes
    [] so the page can call .map right away
*/
export default function useFetch(path, initialData = []) {
  const { token } = useAuth();

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    /*
      stops an old request from overwriting newer state
      also from updating a component that is no longer
      mounted
    */
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await apiRequest(path, { token });

        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [path, token]);

  /*
    return setData so a page can add, change or delete data
    after a create, edit, or delete, without refetching
  */
  return { data, setData, loading, error };
}

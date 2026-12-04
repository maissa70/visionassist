import { useCallback, useEffect, useState } from "react";
import { getDeviceDetails, listDevices } from "../api/devices";
import { getErrorMessage } from "../api/client";

export default function useDevices(onUnauthorized) {
  const [devices, setDevices] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [hours, setHours] = useState(24);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [revision, setRevision] = useState(0);
  const [now, setNow] = useState(Date.now());
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    async function fetchData() {
      setRefreshing(true);
      try {
        const list = await listDevices(controller.signal);
        const id = list.find((item) => String(item.id) === selectedId)?.id ?? list[0]?.id;
        const next = id ? await getDeviceDetails(id, hours, controller.signal) : null;
        if (controller.signal.aborted) return;
        setDevices(list);
        setDetails(next);
        setSelectedId(id ? String(id) : "");
        setUpdatedAt(Date.now());
        setNow(Date.now());
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          if (err?.response?.status === 401) onUnauthorized();
          else setError(getErrorMessage(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
          timer = window.setTimeout(fetchData, 15000);
        }
      }
    }
    fetchData();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [selectedId, hours, revision, onUnauthorized]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const device = devices.find((item) => String(item.id) === selectedId) ?? null;
  const ready = details?.id === device?.id && details?.hours === hours;
  return {
    devices, device, selectedId, setSelectedId, hours, setHours,
    positions: ready ? details.positions : [], events: ready ? details.events : [],
    zone: ready ? details.zone : null, detailsReady: Boolean(ready),
    loading, refreshing, error, updatedAt, now, refresh,
  };
}

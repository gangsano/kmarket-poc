import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import DetailScreen from "./screens/DetailScreen";
import MainScreen from "./screens/MainScreen";
import SearchScreen from "./screens/SearchScreen";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";
const VIETNAM_BOUNDS = {
  rectangle: {
    low: {
      latitude: 8.18,
      longitude: 102.14,
    },
    high: {
      latitude: 23.39,
      longitude: 109.46,
    },
  },
};

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

async function placesSearchText(textQuery, fieldMask) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": API_KEY,
      "X-Goog-FieldMask": fieldMask,
    },
    body: JSON.stringify({
      textQuery,
      pageSize: 20,
      locationRestriction: VIETNAM_BOUNDS,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || res.statusText);
  return data.places ?? [];
}

export default function App() {
  const [screen, setScreen] = useState("main");
  const [addrInput, setAddrInput] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [predEmptyVisible, setPredEmptyVisible] = useState(false);
  const [pickedAddr, setPickedAddr] = useState("—");
  const [nick, setNick] = useState("home");
  const [mapsReady, setMapsReady] = useState(false);
  const [mapsError, setMapsError] = useState("");

  const addrInputRef = useRef(null);
  const searchSeqRef = useRef(0);

  const clearPredictions = useCallback(() => {
    setPredictions([]);
    setPredEmptyVisible(false);
  }, []);

  const openSearch = useCallback(() => {
    searchSeqRef.current += 1;
    setScreen("search");
    setAddrInput("");
    clearPredictions();
    requestAnimationFrame(() => {
      addrInputRef.current?.focus();
    });
  }, [clearPredictions]);

  const renderPredictions = useCallback((list, currentAddrValue) => {
    const trimmed = currentAddrValue.trim();
    if (!list || list.length === 0) {
      setPredictions([]);
      setPredEmptyVisible(Boolean(trimmed));
      return;
    }
    setPredEmptyVisible(false);
    setPredictions(list);
  }, []);

  const goDetail = useCallback(async (textQuery) => {
    setScreen("detail");
    setPickedAddr(textQuery);
    try {
      await placesSearchText(textQuery, "places.displayName,places.formattedAddress,places.location");
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const onPickPrediction = useCallback(
    (pr) => {
      const text = pr.formattedAddress || pr.displayName || "";
      // clearPredictions();
      goDetail(text);
    },
    [goDetail],
  );

  const fetchPredictions = useMemo(
    () =>
      debounce((rawInput) => {
        const q = rawInput.trim();
        if (q.length < 1) {
          setPredictions([]);
          setPredEmptyVisible(false);
          return;
        }

        const seq = ++searchSeqRef.current;
        void (async () => {
          try {
            const places = await placesSearchText(q, "places.displayName,places.formattedAddress,places.id");
            if (seq !== searchSeqRef.current) return;

            if (!places.length) {
              renderPredictions([], rawInput);
              return;
            }

            const list = places.map((p) => ({
              id: p.id ?? p.name,
              displayName: p.displayName?.text ?? "",
              formattedAddress: p.formattedAddress ?? "",
            }));
            renderPredictions(list, rawInput);
          } catch {
            if (seq !== searchSeqRef.current) return;
            renderPredictions([], rawInput);
          }
        })();
      }, 250),
    [renderPredictions],
  );

  useEffect(() => {
    if (!API_KEY) {
      setMapsError("VITE_GOOGLE_MAPS_API_KEY가 설정되어 있지 않습니다. .env 파일을 확인하세요.");
      setMapsReady(false);
      return;
    }
    setMapsReady(true);
    setMapsError("");
  }, []);

  const onAddrInput = useCallback(
    (e) => {
      const v = e.target.value;
      setAddrInput(v);
      fetchPredictions(v);
    },
    [fetchPredictions],
  );

  const onSearchBack = useCallback(() => {
    searchSeqRef.current += 1;
    clearPredictions();
    setAddrInput("");
    setScreen("main");
  }, [clearPredictions]);

  return (
    <div className="phone">
      {mapsError ? <div className="maps-error">{mapsError}</div> : null}

      {screen === "main" ? <MainScreen onOpenSearch={openSearch} /> : null}

      {screen === "search" ? (
        <SearchScreen
          mapsReady={mapsReady}
          addrInputRef={addrInputRef}
          addrInput={addrInput}
          onAddrInput={onAddrInput}
          onBack={onSearchBack}
          predictions={predictions}
          predEmptyVisible={predEmptyVisible}
          onPickPrediction={onPickPrediction}
        />
      ) : null}

      {screen === "detail" ? (
        <DetailScreen pickedAddr={pickedAddr} onBack={() => setScreen("search")} nick={nick} setNick={setNick} />
      ) : null}
    </div>
  );
}

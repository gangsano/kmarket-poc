import { useCallback, useMemo, useRef, useState } from "react";
import "./App.css";
import DetailScreen from "./screens/DetailScreen";
import MainScreen from "./screens/MainScreen";
import SearchScreen from "./screens/SearchScreen";

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

import { mapV1PlaceToPrediction } from "../lib/googlePlacesTextSearch.js";

/** Places API (New) v1 Text Search via `/api/get-places` (Vercel or Vite dev middleware). */
async function placesTextSearchProxy(textQuery) {
  const res = await fetch("/api/get-places", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ textQuery }),
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = typeof data.error === "string" ? data.error : res.statusText;
    throw new Error(msg);
  }
  return (data.places ?? []).map(mapV1PlaceToPrediction);
}

export default function App() {
  const [screen, setScreen] = useState("main");
  const [addrInput, setAddrInput] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [predEmptyVisible, setPredEmptyVisible] = useState(false);
  const [pickedAddr, setPickedAddr] = useState("—");
  const [nick, setNick] = useState("home");
  const mapsReady = true;
  const mapsError = "";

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
      await placesTextSearchProxy(textQuery);
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const onPickPrediction = useCallback(
    (pr) => {
      const text = pr.formattedAddress || pr.displayName || "";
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
            const results = await placesTextSearchProxy(q);
            if (seq !== searchSeqRef.current) return;

            if (!results.length) {
              renderPredictions([], rawInput);
              return;
            }

            renderPredictions(results, rawInput);
          } catch {
            if (seq !== searchSeqRef.current) return;
            renderPredictions([], rawInput);
          }
        })();
      }, 250),
    [renderPredictions],
  );

  const onAddrChange = useCallback((e) => {
    setAddrInput(e.target.value);
  }, []);

  const onAddrInput = useCallback(
    (e) => {
      e.preventDefault();
      const v = addrInputRef.current?.value ?? "";
      if (/Mobi|Android|iPhone/i.test(navigator.userAgent))
        addrInputRef.current?.blur();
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
          onAddrChange={onAddrChange}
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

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

/** Classic Text Search JSON via Vercel `/api/get-places` (or Vite dev middleware). */
async function placesTextSearchProxy(textQuery) {
  const params = new URLSearchParams({ query: textQuery });
  const res = await fetch(`/api/get-places?${params}`);
  const data = await res.json();
  if (!res.ok) {
    const msg = typeof data.error === "string" ? data.error : res.statusText;
    throw new Error(msg);
  }
  if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(data.error_message || data.status);
  }
  return data.results ?? [];
}

function mapClassicPlaceToPrediction(r) {
  return {
    id: r.place_id,
    displayName: r.name ?? "",
    formattedAddress: r.formatted_address ?? "",
  };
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
            const results = await placesTextSearchProxy(q);
            if (seq !== searchSeqRef.current) return;

            if (!results.length) {
              renderPredictions([], rawInput);
              return;
            }

            const list = results.map(mapClassicPlaceToPrediction);
            renderPredictions(list, rawInput);
          } catch {
            if (seq !== searchSeqRef.current) return;
            renderPredictions([], rawInput);
          }
        })();
      }, 250),
    [renderPredictions],
  );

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

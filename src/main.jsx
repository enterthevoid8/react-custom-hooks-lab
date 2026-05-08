import React, { useCallback, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import {
  useAsync,
  useClickOutside,
  useClipboard,
  useCounter,
  useDebounce,
  useDisclosure,
  useDocumentTitle,
  useFocus,
  useForm,
  useGeolocation,
  useHistoryState,
  useHover,
  useInput,
  useIntersectionObserver,
  useInterval,
  useKeyPress,
  useLocalStorage,
  useMeasure,
  useMediaQuery,
  useModal,
  useOnlineStatus,
  usePageVisibility,
  usePrevious,
  useQueryParam,
  useSessionStorage,
  useStepper,
  useTabs,
  useThrottle,
  useTimeout,
  useToggle,
  useWhyDidYouUpdate,
  useWindowSize,
} from "./hooks/customHooks";

function HookCard({ title, purpose, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="purpose">{purpose}</p>
      <div className="demo">{children}</div>
    </section>
  );
}

function StateHooksDemo() {
  const toggle = useToggle(false);
  const counter = useCounter(0, { min: 0, max: 10, step: 1 });
  const previousCount = usePrevious(counter.count);
  const history = useHistoryState("First value");
  const [name, setName, removeName] = useLocalStorage("custom-hook-name", "Lalit");
  const [draft, setDraft, removeDraft] = useSessionStorage("custom-hook-draft", "Temporary session note");

  return (
    <HookCard title="State and Persistence Hooks" purpose="Reusable hooks for common state patterns.">
      <div className="grid two">
        <div>
          <h3>useToggle</h3>
          <p>Status: <strong>{toggle.value ? "ON" : "OFF"}</strong></p>
          <button onClick={toggle.toggle}>Toggle</button>
        </div>
        <div>
          <h3>useCounter + usePrevious</h3>
          <p>Current: {counter.count} | Previous: {previousCount ?? "none"}</p>
          <button onClick={counter.decrement}>-</button>
          <button onClick={counter.increment}>+</button>
          <button onClick={counter.reset}>Reset</button>
        </div>
        <div>
          <h3>useHistoryState</h3>
          <input value={history.value} onChange={(event) => history.set(event.target.value)} />
          <p>History index: {history.index}</p>
          <button disabled={!history.canUndo} onClick={history.undo}>Undo</button>
          <button disabled={!history.canRedo} onClick={history.redo}>Redo</button>
        </div>
        <div>
          <h3>useLocalStorage / useSessionStorage</h3>
          <input value={name} onChange={(event) => setName(event.target.value)} />
          <button onClick={removeName}>Clear Local</button>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button onClick={removeDraft}>Clear Session</button>
        </div>
      </div>
    </HookCard>
  );
}

function TimingHooksDemo() {
  const [text, setText] = useState("");
  const debouncedText = useDebounce(text, 600);
  const throttledText = useThrottle(text, 600);
  const [timeoutMessage, setTimeoutMessage] = useState("Waiting 2 seconds...");
  const [seconds, setSeconds] = useState(0);

  useTimeout(() => setTimeoutMessage("useTimeout fired once."), 2000);
  useInterval(() => setSeconds((prev) => prev + 1), 1000);

  return (
    <HookCard title="Timing Hooks" purpose="Useful for search boxes, autosave, polling, and scheduled actions.">
      <input placeholder="Type quickly" value={text} onChange={(event) => setText(event.target.value)} />
      <p>Immediate: {text || "-"}</p>
      <p>Debounced after pause: {debouncedText || "-"}</p>
      <p>Throttled while typing: {throttledText || "-"}</p>
      <p>{timeoutMessage}</p>
      <p>useInterval seconds: {seconds}</p>
    </HookCard>
  );
}

function BrowserHooksDemo() {
  const size = useWindowSize();
  const isMobile = useMediaQuery("(max-width: 640px)");
  const online = useOnlineStatus();
  const visible = usePageVisibility();
  const isEscapePressed = useKeyPress("Escape");
  const { copied, copy } = useClipboard();
  const geo = useGeolocation();

  useDocumentTitle(`Custom Hooks Lab - ${online ? "Online" : "Offline"}`);

  return (
    <HookCard title="Browser API Hooks" purpose="Hooks that wrap browser state and events.">
      <div className="grid two">
        <p>Window: {size.width}px × {size.height}px</p>
        <p>Media query: {isMobile ? "Mobile width" : "Desktop/tablet width"}</p>
        <p>Network: {online ? "Online" : "Offline"}</p>
        <p>Page visible: {visible ? "Yes" : "No"}</p>
        <p>Hold Escape key: {isEscapePressed ? "Pressed" : "Not pressed"}</p>
        <p>Clipboard: {copied ? "Copied!" : "Ready"}</p>
      </div>
      <button onClick={() => copy("React custom hooks are reusable functions.")}>Copy Text</button>
      <button onClick={geo.getLocation}>Get Geolocation</button>
      <p>{geo.loading ? "Finding location..." : geo.error || (geo.position ? `Lat ${geo.position.coords.latitude.toFixed(4)}, Long ${geo.position.coords.longitude.toFixed(4)}` : "Location not requested")}</p>
    </HookCard>
  );
}

function DomHooksDemo() {
  const boxRef = useRef(null);
  const [outsideClicks, setOutsideClicks] = useState(0);
  const [hoverRef, hovered] = useHover();
  const [focusRef, focused] = useFocus();
  const [measureRef, rect] = useMeasure();
  const [observerRef, entry] = useIntersectionObserver({ threshold: 0.4 });

  useClickOutside(boxRef, () => setOutsideClicks((prev) => prev + 1));

  return (
    <HookCard title="DOM Interaction Hooks" purpose="Hooks for refs, measuring, hover, focus, outside clicks, and visibility observation.">
      <div ref={boxRef} className="interactive-box">
        Click inside me, then outside. Outside clicks: {outsideClicks}
      </div>
      <div ref={hoverRef} className="interactive-box">useHover: {hovered ? "Hovered" : "Not hovered"}</div>
      <input ref={focusRef} placeholder="Focus me" />
      <p>useFocus: {focused ? "Focused" : "Blurred"}</p>
      <div ref={measureRef} className="measure-box">Resize the window and this box is measured.</div>
      <p>Measured width: {rect ? `${Math.round(rect.width)}px` : "not measured"}</p>
      <div className="spacer">Scroll a little inside the page.</div>
      <div ref={observerRef} className="interactive-box">
        useIntersectionObserver: {entry?.isIntersecting ? "Visible" : "Not visible enough"}
      </div>
    </HookCard>
  );
}

function AsyncHooksDemo() {
  const fakeApi = useCallback(
    () =>
      new Promise((resolve) => {
        setTimeout(() => resolve({ id: Date.now(), message: "Data loaded from fake API" }), 800);
      }),
    []
  );
  const asyncState = useAsync(fakeApi, false);

  return (
    <HookCard title="Async Hooks" purpose="Hooks for loading, success, and error states.">
      <button onClick={() => asyncState.execute()}>Run useAsync</button>
      <p>Status: {asyncState.status}</p>
      <p>{asyncState.loading ? "Loading..." : asyncState.data?.message || "No data yet"}</p>
      <p className="note">useFetch is also included in the hooks folder. It uses fetch internally; this demo uses a fake API so it works offline.</p>
    </HookCard>
  );
}

function FormHooksDemo() {
  const search = useInput("");
  const validate = useCallback((values) => {
    const errors = {};
    if (!values.email.includes("@")) errors.email = "Email must contain @";
    if (values.password.length < 6) errors.password = "Password needs at least 6 characters";
    return errors;
  }, []);
  const form = useForm({ email: "", password: "" }, validate);

  return (
    <HookCard title="Form Hooks" purpose="Custom hooks for input binding, form state, touched fields, validation, and reset.">
      <h3>useInput</h3>
      <input placeholder="Search" {...search.bind} />
      <p>Search value: {search.value || "-"}</p>
      <button onClick={search.reset}>Reset Search</button>

      <h3>useForm</h3>
      <input placeholder="Email" {...form.register("email")} />
      {form.touched.email && form.errors.email && <p className="error">{form.errors.email}</p>}
      <input placeholder="Password" type="password" {...form.register("password")} />
      {form.touched.password && form.errors.password && <p className="error">{form.errors.password}</p>}
      <p>Form valid: {form.isValid ? "Yes" : "No"}</p>
      <button onClick={form.reset}>Reset Form</button>
    </HookCard>
  );
}

function UiHooksDemo() {
  const disclosure = useDisclosure(false);
  const modal = useModal(false);
  const stepper = useStepper(3);
  const tabs = useTabs("overview");

  return (
    <HookCard title="UI Pattern Hooks" purpose="Hooks that control common UI patterns.">
      <h3>useDisclosure</h3>
      <button onClick={disclosure.toggle}>{disclosure.isOpen ? "Hide" : "Show"} Panel</button>
      {disclosure.isOpen && <p className="panel">This panel is controlled by useDisclosure.</p>}

      <h3>useModal</h3>
      <button onClick={modal.open}>Open Modal</button>
      {modal.isOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Modal</h3>
            <p>Body scroll is locked while this modal is open.</p>
            <button onClick={modal.close}>Close</button>
          </div>
        </div>
      )}

      <h3>useStepper</h3>
      <p>Step {stepper.step + 1} of 3</p>
      <button disabled={stepper.isFirst} onClick={stepper.previous}>Previous</button>
      <button disabled={stepper.isLast} onClick={stepper.next}>Next</button>

      <h3>useTabs</h3>
      <div role="tablist" className="tabs">
        <button {...tabs.getTabProps("overview")}>Overview</button>
        <button {...tabs.getTabProps("details")}>Details</button>
        <button {...tabs.getTabProps("settings")}>Settings</button>
      </div>
      <p>Active tab: {tabs.activeTab}</p>
    </HookCard>
  );
}

function UrlAndDebugDemo() {
  const [query, setQuery] = useQueryParam("topic", "hooks");
  const [count, setCount] = useState(0);
  const debugProps = useMemo(() => ({ count, query }), [count, query]);
  useWhyDidYouUpdate("UrlAndDebugDemo", debugProps);

  return (
    <HookCard title="URL and Debug Hooks" purpose="Hooks for query params and render debugging.">
      <input value={query} onChange={(event) => setQuery(event.target.value)} />
      <p>URL query param topic: {query || "empty"}</p>
      <button onClick={() => setCount((prev) => prev + 1)}>Cause Re-render: {count}</button>
      <p className="note">Open the browser console to see useWhyDidYouUpdate logs.</p>
    </HookCard>
  );
}

function App() {
  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">React Custom Hooks Lab</p>
        <h1>Reusable custom hooks with working examples</h1>
        <p>
          This project demonstrates practical custom hooks built using React's built-in hooks. Each card shows a real-world use case and the hook source is available in <code>src/hooks/customHooks.js</code>.
        </p>
      </header>

      <StateHooksDemo />
      <TimingHooksDemo />
      <BrowserHooksDemo />
      <DomHooksDemo />
      <AsyncHooksDemo />
      <FormHooksDemo />
      <UiHooksDemo />
      <UrlAndDebugDemo />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

import {
  useCallback,
  useDebugValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export function useToggle(initialValue = false) {
  const [value, setValue] = useState(Boolean(initialValue));
  const toggle = useCallback(() => setValue((prev) => !prev), []);
  const setTrue = useCallback(() => setValue(true), []);
  const setFalse = useCallback(() => setValue(false), []);
  useDebugValue(value ? "on" : "off");
  return { value, toggle, setTrue, setFalse };
}

export function useCounter(initialValue = 0, options = {}) {
  const { min = -Infinity, max = Infinity, step = 1 } = options;
  const [count, setCount] = useState(initialValue);
  const clamp = useCallback((next) => Math.min(max, Math.max(min, next)), [max, min]);
  const increment = useCallback(() => setCount((prev) => clamp(prev + step)), [clamp, step]);
  const decrement = useCallback(() => setCount((prev) => clamp(prev - step)), [clamp, step]);
  const reset = useCallback(() => setCount(initialValue), [initialValue]);
  return { count, setCount, increment, decrement, reset };
}

export function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}

export function useHistoryState(initialValue) {
  const [value, setValue] = useState(initialValue);
  const [history, setHistory] = useState([initialValue]);
  const [index, setIndex] = useState(0);

  const set = useCallback(
    (nextValue) => {
      setValue((current) => {
        const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
        setHistory((prev) => [...prev.slice(0, index + 1), resolved]);
        setIndex((prev) => prev + 1);
        return resolved;
      });
    },
    [index]
  );

  const undo = useCallback(() => {
    setIndex((prev) => {
      const nextIndex = Math.max(0, prev - 1);
      setValue(history[nextIndex]);
      return nextIndex;
    });
  }, [history]);

  const redo = useCallback(() => {
    setIndex((prev) => {
      const nextIndex = Math.min(history.length - 1, prev + 1);
      setValue(history[nextIndex]);
      return nextIndex;
    });
  }, [history]);

  return { value, set, undo, redo, canUndo: index > 0, canRedo: index < history.length - 1, history, index };
}

function readStorage(storage, key, initialValue) {
  if (typeof window === "undefined") return initialValue;
  try {
    const item = storage.getItem(key);
    return item ? JSON.parse(item) : initialValue;
  } catch {
    return initialValue;
  }
}

function useStorage(storageName, key, initialValue) {
  const storage = typeof window !== "undefined" ? window[storageName] : undefined;
  const [value, setValue] = useState(() => readStorage(storage, key, initialValue));

  useEffect(() => {
    if (!storage) return;
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore unavailable or full storage.
    }
  }, [key, storage, value]);

  const remove = useCallback(() => {
    storage?.removeItem(key);
    setValue(initialValue);
  }, [initialValue, key, storage]);

  return [value, setValue, remove];
}

export function useLocalStorage(key, initialValue) {
  return useStorage("localStorage", key, initialValue);
}

export function useSessionStorage(key, initialValue) {
  return useStorage("sessionStorage", key, initialValue);
}

export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(id);
  }, [delay, value]);
  return debouncedValue;
}

export function useThrottle(value, delay = 500) {
  const [throttledValue, setThrottledValue] = useState(value);
  const lastUpdated = useRef(Date.now());

  useEffect(() => {
    const elapsed = Date.now() - lastUpdated.current;
    if (elapsed >= delay) {
      lastUpdated.current = Date.now();
      setThrottledValue(value);
      return undefined;
    }

    const id = window.setTimeout(() => {
      lastUpdated.current = Date.now();
      setThrottledValue(value);
    }, delay - elapsed);

    return () => window.clearTimeout(id);
  }, [delay, value]);

  return throttledValue;
}

export function useTimeout(callback, delay) {
  const savedCallback = useRef(callback);
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return undefined;
    const id = window.setTimeout(() => savedCallback.current(), delay);
    return () => window.clearTimeout(id);
  }, [delay]);
}

export function useInterval(callback, delay) {
  const savedCallback = useRef(callback);
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return undefined;
    const id = window.setInterval(() => savedCallback.current(), delay);
    return () => window.clearInterval(id);
  }, [delay]);
}

export function useEventListener(target, eventName, handler, options) {
  const savedHandler = useRef(handler);
  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const targetElement = target?.current ?? target ?? window;
    if (!targetElement?.addEventListener) return undefined;
    const listener = (event) => savedHandler.current(event);
    targetElement.addEventListener(eventName, listener, options);
    return () => targetElement.removeEventListener(eventName, listener, options);
  }, [eventName, options, target]);
}

export function useWindowSize() {
  const getSize = () => ({
    width: typeof window === "undefined" ? 0 : window.innerWidth,
    height: typeof window === "undefined" ? 0 : window.innerHeight,
  });
  const [size, setSize] = useState(getSize);
  useEventListener(typeof window !== "undefined" ? window : undefined, "resize", () => setSize(getSize()));
  return size;
}

export function useMediaQuery(query) {
  const getMatches = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  }, [query]);

  const [matches, setMatches] = useState(getMatches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const listener = () => setMatches(media.matches);
    listener();
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}

export function useOnlineStatus() {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  useEventListener(window, "online", () => setOnline(true));
  useEventListener(window, "offline", () => setOnline(false));
  return online;
}

export function useDocumentTitle(title) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}

export function useClipboard(timeout = 1500) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(
    async (text) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), timeout);
        return true;
      } catch {
        setCopied(false);
        return false;
      }
    },
    [timeout]
  );
  return { copied, copy };
}

export function useGeolocation() {
  const [state, setState] = useState({ loading: false, position: null, error: null });
  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ loading: false, position: null, error: "Geolocation is not supported" });
      return;
    }
    setState({ loading: true, position: null, error: null });
    navigator.geolocation.getCurrentPosition(
      (position) => setState({ loading: false, position, error: null }),
      (error) => setState({ loading: false, position: null, error: error.message })
    );
  }, []);
  return { ...state, getLocation };
}

export function usePageVisibility() {
  const [visible, setVisible] = useState(() => document.visibilityState === "visible");
  useEventListener(document, "visibilitychange", () => setVisible(document.visibilityState === "visible"));
  return visible;
}

export function useKeyPress(targetKey) {
  const [pressed, setPressed] = useState(false);
  useEventListener(window, "keydown", (event) => {
    if (event.key === targetKey) setPressed(true);
  });
  useEventListener(window, "keyup", (event) => {
    if (event.key === targetKey) setPressed(false);
  });
  return pressed;
}

export function useClickOutside(ref, handler) {
  useEventListener(document, "mousedown", (event) => {
    if (!ref.current || ref.current.contains(event.target)) return;
    handler(event);
  });
}

export function useHover() {
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);
  useEventListener(ref, "mouseenter", () => setHovered(true));
  useEventListener(ref, "mouseleave", () => setHovered(false));
  return [ref, hovered];
}

export function useFocus() {
  const [focused, setFocused] = useState(false);
  const ref = useRef(null);
  useEventListener(ref, "focus", () => setFocused(true));
  useEventListener(ref, "blur", () => setFocused(false));
  return [ref, focused];
}

export function useAsync(asyncFunction, immediate = true) {
  const [status, setStatus] = useState("idle");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setStatus("pending");
      setData(null);
      setError(null);
      try {
        const response = await asyncFunction(...args);
        setData(response);
        setStatus("success");
        return response;
      } catch (err) {
        setError(err);
        setStatus("error");
        throw err;
      }
    },
    [asyncFunction]
  );

  useEffect(() => {
    if (immediate) execute().catch(() => {});
  }, [execute, immediate]);

  return { execute, status, data, error, loading: status === "pending" };
}

export function useFetch(url, options) {
  return useAsync(
    useCallback(async () => {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      return response.json();
    }, [options, url])
  );
}

export function useInput(initialValue = "") {
  const [value, setValue] = useState(initialValue);
  const onChange = useCallback((event) => setValue(event.target.value), []);
  const reset = useCallback(() => setValue(initialValue), [initialValue]);
  return { value, setValue, onChange, reset, bind: { value, onChange } };
}

export function useForm(initialValues, validate = () => ({})) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const errors = useMemo(() => validate(values), [validate, values]);
  const isValid = Object.keys(errors).length === 0;

  const register = useCallback(
    (name) => ({
      name,
      value: values[name] ?? "",
      onChange: (event) => setValues((prev) => ({ ...prev, [name]: event.target.value })),
      onBlur: () => setTouched((prev) => ({ ...prev, [name]: true })),
    }),
    [values]
  );

  const reset = useCallback(() => {
    setValues(initialValues);
    setTouched({});
  }, [initialValues]);

  return { values, setValues, touched, errors, isValid, register, reset };
}

export function useDisclosure(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  return {
    isOpen,
    open: useCallback(() => setIsOpen(true), []),
    close: useCallback(() => setIsOpen(false), []),
    toggle: useCallback(() => setIsOpen((prev) => !prev), []),
  };
}

export function useModal(initialOpen = false) {
  const disclosure = useDisclosure(initialOpen);
  useEffect(() => {
    document.body.style.overflow = disclosure.isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [disclosure.isOpen]);
  return disclosure;
}

export function useStepper(totalSteps, initialStep = 0) {
  const [step, setStep] = useState(initialStep);
  const next = useCallback(() => setStep((prev) => Math.min(totalSteps - 1, prev + 1)), [totalSteps]);
  const previous = useCallback(() => setStep((prev) => Math.max(0, prev - 1)), []);
  const goTo = useCallback((nextStep) => setStep(Math.min(totalSteps - 1, Math.max(0, nextStep))), [totalSteps]);
  return { step, next, previous, goTo, isFirst: step === 0, isLast: step === totalSteps - 1 };
}

export function useTabs(defaultTab) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const getTabProps = useCallback(
    (tab) => ({
      role: "tab",
      "aria-selected": activeTab === tab,
      className: activeTab === tab ? "tab active" : "tab",
      onClick: () => setActiveTab(tab),
    }),
    [activeTab]
  );
  return { activeTab, setActiveTab, getTabProps };
}

export function useIntersectionObserver(options = {}) {
  const [entry, setEntry] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([observerEntry]) => setEntry(observerEntry), options);
    observer.observe(node);
    return () => observer.disconnect();
  }, [options.root, options.rootMargin, options.threshold]);

  return [ref, entry];
}

export function useQueryParam(key, defaultValue = "") {
  const getValue = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get(key) ?? defaultValue;
  }, [defaultValue, key]);

  const [value, setValue] = useState(getValue);

  const updateValue = useCallback(
    (nextValue) => {
      const params = new URLSearchParams(window.location.search);
      if (nextValue) params.set(key, nextValue);
      else params.delete(key);
      const nextUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.pushState({}, "", nextUrl);
      setValue(nextValue);
    },
    [key]
  );

  useEventListener(window, "popstate", () => setValue(getValue()));

  return [value, updateValue];
}

export function useMeasure() {
  const ref = useRef(null);
  const [rect, setRect] = useState(null);

  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const measure = () => setRect(ref.current.getBoundingClientRect());
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, rect];
}

export function useWhyDidYouUpdate(name, props) {
  const previousProps = useRef(props);
  useEffect(() => {
    const allKeys = Object.keys({ ...previousProps.current, ...props });
    const changes = {};
    allKeys.forEach((key) => {
      if (!Object.is(previousProps.current[key], props[key])) {
        changes[key] = { from: previousProps.current[key], to: props[key] };
      }
    });
    if (Object.keys(changes).length) {
      console.log(`[why-did-you-update] ${name}`, changes);
    }
    previousProps.current = props;
  });
}

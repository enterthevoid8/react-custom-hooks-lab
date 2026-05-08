# React Custom Hooks Lab

A runnable Vite + React project that demonstrates practical **custom hooks** with working UI examples.

## Run

```bash
npm install
npm run dev
```

Then open the URL printed by Vite, usually:

```bash
http://localhost:5173
```

## Main File Structure

```txt
src/
  main.jsx                # Demo UI for every custom hook group
  styles.css              # Basic styling
  hooks/
    customHooks.js        # All custom hook implementations
```

## Custom Hooks Included

### State and persistence

- `useToggle`
- `useCounter`
- `usePrevious`
- `useHistoryState`
- `useLocalStorage`
- `useSessionStorage`

### Timing and performance behavior

- `useDebounce`
- `useThrottle`
- `useTimeout`
- `useInterval`
- `useEventListener`

### Browser APIs

- `useWindowSize`
- `useMediaQuery`
- `useOnlineStatus`
- `useDocumentTitle`
- `useClipboard`
- `useGeolocation`
- `usePageVisibility`
- `useKeyPress`

### DOM and refs

- `useClickOutside`
- `useHover`
- `useFocus`
- `useIntersectionObserver`
- `useMeasure`

### Async/network

- `useAsync`
- `useFetch`

### Forms

- `useInput`
- `useForm`

### UI patterns

- `useDisclosure`
- `useModal`
- `useStepper`
- `useTabs`

### URL and debugging

- `useQueryParam`
- `useWhyDidYouUpdate`

## Important Note

There is no fixed list of "all possible" custom hooks because custom hooks are simply reusable functions that call React hooks. This project covers the most common and interview-useful custom hook patterns used in real React applications.

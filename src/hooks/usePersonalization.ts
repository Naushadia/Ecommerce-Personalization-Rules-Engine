import { useCallback, useEffect, useReducer, useRef } from 'react';
import { UserEvent, ShopperState } from '@/lib/schemas';

// Demo catalog used by the simulator. A production flow should resolve products server-side.
const PRODUCTS = [
  { id: 'PROD-001', name: 'Winter Parka', price: 249.99, sku: 'WINT-PK-BLK-L', category: 'Winter Apparel' },
  { id: 'PROD-002', name: 'Leather Boots', price: 189.5, sku: 'BOOT-L-BRN-09', category: 'Winter Apparel' },
  { id: 'PROD-003', name: 'Wool Beanie', price: 34, sku: 'BEAN-W-GRY-OS', category: 'Winter Apparel' },
  { id: 'PROD-004', name: 'Thermal Socks', price: 18, sku: 'SOCK-T-WHT-M', category: 'Winter Apparel' },
] as const;

type State = { events: UserEvent[]; isProcessing: boolean; shopperState: ShopperState | null };
type Action =
  | { type: 'ADD_EVENT'; payload: UserEvent }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_SHOPPER_STATE'; payload: ShopperState }
  | { type: 'RESET' };

const initialState: State = { events: [], isProcessing: false, shopperState: null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_EVENT': return { ...state, events: [...state.events, action.payload] };
    case 'SET_PROCESSING': return { ...state, isProcessing: action.payload };
    case 'SET_SHOPPER_STATE': return { ...state, shopperState: action.payload, isProcessing: false };
    case 'RESET': return initialState;
  }
}

export function usePersonalization() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const latestEvents = useRef(state.events);
  const requestVersion = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => { latestEvents.current = state.events; }, [state.events]);

  useEffect(() => {
    if (state.events.length === 0) return;
    const timer = window.setTimeout(async () => {
      const version = ++requestVersion.current;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      dispatch({ type: 'SET_PROCESSING', payload: true });
      try {
        const response = await fetch('/api/classify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(latestEvents.current),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Classification request failed');
        const data = await response.json();
        if (version === requestVersion.current) {
          dispatch({ type: 'SET_SHOPPER_STATE', payload: data.shopperState });
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        if (version === requestVersion.current) dispatch({ type: 'SET_PROCESSING', payload: false });
        console.error('Classification error:', error instanceof Error ? error.message : 'Unknown error');
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [state.events]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const trackEvent = useCallback((eventType: UserEvent['eventType']) => {
    const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    dispatch({
      type: 'ADD_EVENT',
      payload: {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        eventType,
        metadata: { product, source: 'Direct', device: 'Desktop' },
      },
    });
  }, []);

  return { events: state.events, isProcessing: state.isProcessing, shopperState: state.shopperState, trackEvent, reset: () => dispatch({ type: 'RESET' }) };
}

import { useReducer, useEffect, useCallback, useState, useRef } from 'react';
import { UserEvent, ShopperState } from '@/lib/schemas';

// Hardcoded products array
const PRODUCTS = [
  { id: 'PROD-001', name: 'Winter Parka', price: 249.99, sku: 'WINT-PK-BLK-L', category: 'Winter Apparel' },
  { id: 'PROD-002', name: 'Leather Boots', price: 189.50, sku: 'BOOT-L-BRN-09', category: 'Winter Apparel' },
  { id: 'PROD-003', name: 'Wool Beanie', price: 34.00, sku: 'BEAN-W-GRY-OS', category: 'Winter Apparel' },
  { id: 'PROD-004', name: 'Thermal Socks', price: 18.00, sku: 'SOCK-T-WHT-M', category: 'Winter Apparel' }
];

type State = {
  events: UserEvent[];
  isProcessing: boolean;
  shopperState: ShopperState | null;
};

type Action = 
  | { type: 'ADD_EVENT'; payload: UserEvent }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_SHOPPER_STATE'; payload: ShopperState }
  | { type: 'RESET' };

const initialState: State = {
  events: [],
  isProcessing: false,
  shopperState: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_EVENT':
      return { ...state, events: [...state.events, action.payload] };
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };
    case 'SET_SHOPPER_STATE':
      return { ...state, shopperState: action.payload, isProcessing: false };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function usePersonalization() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const classifyEvents = async (eventsToClassify: UserEvent[]) => {
    dispatch({ type: 'SET_PROCESSING', payload: true });
    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventsToClassify),
      });
      if (!res.ok) throw new Error('Failed to classify events');
      const data = await res.json();
      dispatch({ type: 'SET_SHOPPER_STATE', payload: data.shopperState });
    } catch (error) {
      console.error('Classification error:', error);
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  };

  const trackEvent = useCallback((eventType: UserEvent['eventType']) => {
    // Pick a random product
    const randomProduct = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    
    const newEvent: UserEvent = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      eventType,
      metadata: {
        product: randomProduct,
        source: 'Direct',
        device: 'Desktop',
      }
    };

    dispatch({ type: 'ADD_EVENT', payload: newEvent });

    // Debounce the API call
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      // Use functional state updater logic by passing current events
      // To ensure we get the latest events, we actually rely on the fact that 
      // the effect closure might be stale, but we can just use the state that will be available
      // Actually, since we want the latest state.events + newEvent, let's just pass it directly.
      // Wait, since we are inside useCallback, state.events is stale unless we add it to deps.
      // Let's use a ref for the latest events to avoid redefining the function.
    }, 1000);
  }, []);

  // Correct debounce implementation using a ref for the latest events
  const eventsRef = useRef(state.events);
  useEffect(() => {
    eventsRef.current = state.events;
  }, [state.events]);

  useEffect(() => {
    // Only debounce if we have events
    if (state.events.length === 0) return;

    const timer = setTimeout(() => {
      // Trigger API call with latest events
      classifyEvents(eventsRef.current);
    }, 1000);

    return () => clearTimeout(timer);
  }, [state.events]);

  // Redefining trackEvent to just dispatch
  const trackEventClean = useCallback((eventType: UserEvent['eventType']) => {
    const randomProduct = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const newEvent: UserEvent = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      eventType,
      metadata: {
        product: randomProduct,
        source: 'Direct',
        device: 'Desktop',
      }
    };
    dispatch({ type: 'ADD_EVENT', payload: newEvent });
  }, []);

  return {
    events: state.events,
    isProcessing: state.isProcessing,
    shopperState: state.shopperState,
    trackEvent: trackEventClean,
    reset: () => dispatch({ type: 'RESET' })
  };
}

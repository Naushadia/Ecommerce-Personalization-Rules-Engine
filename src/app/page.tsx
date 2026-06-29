'use client';

import { usePersonalization } from '@/hooks/usePersonalization';

export default function Page() {
  const { events, isProcessing, shopperState, trackEvent } = usePersonalization();

  return (
    <>
      {/* Top AppBar Component */}
      <header className="bg-surface dark:bg-background w-full top-0 sticky border-b border-outline-variant dark:border-outline z-50">
        <div className="flex justify-between items-center h-16 px-gutter max-w-container-max mx-auto">
          <div className="flex items-center gap-stack-md">
            <span className="material-symbols-outlined text-primary" data-icon="settings_input_component">settings_input_component</span>
            <h1 className="font-headline-md text-headline-md font-bold text-primary dark:text-on-primary">Engine Dashboard</h1>
          </div>
          <div className="h-8 w-8 rounded-full bg-surface-container-high overflow-hidden border border-outline-variant">
            <img className="object-cover w-full h-full" alt="User avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4tSOf0coW32umqFJk-Am89_g8SnxTsPrcX9r3o003fVsyhNbdaf70O6QgyJdiNRj7xBtrifbp5rPYxbUwqxP4kPFLzPV83esrTUAWoxjLKocD_QHbEzLyfseeahgPaFrTKnK91oFRzc2a_jk0z8WDnTFjK_4tAtgaXtiwWZvjW9rYdUEPxgZhBwlS4W1VyLR0eePuPMtVsi-BxRT0NNq60CBBL-W8Qd3mKZKJGtiZW_J7RPXofb2lc47OomOHGizy3IpG0KgsXc8" />
          </div>
        </div>
      </header>

      <main className="max-w-container-max mx-auto p-gutter space-y-stack-lg pb-24 md:grid md:grid-cols-2 md:gap-gutter md:space-y-0">
        {/* Simulation Controls Section */}
        <section className="space-y-stack-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Simulation Controls</h2>
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Manual Trigger</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => trackEvent('page_view')}
              className="bg-surface-container-lowest border border-outline-variant p-4 flex flex-col items-start gap-stack-sm transition-all duration-200 hover:bg-surface-container-low active:scale-95 shadow-sm group">
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="visibility">visibility</span>
              <span className="font-label-md text-label-md text-on-surface">View Product</span>
            </button>
            <button 
              onClick={() => trackEvent('add_to_cart')}
              className="bg-surface-container-lowest border border-outline-variant p-4 flex flex-col items-start gap-stack-sm transition-all duration-200 hover:bg-surface-container-low active:scale-95 shadow-sm group">
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="shopping_cart">shopping_cart</span>
              <span className="font-label-md text-label-md text-on-surface">Add to Cart</span>
            </button>
            <button 
              onClick={() => trackEvent('coupon_applied')}
              className="bg-surface-container-lowest border border-outline-variant p-4 flex flex-col items-start gap-stack-sm transition-all duration-200 hover:bg-surface-container-low active:scale-95 shadow-sm group">
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="confirmation_number">confirmation_number</span>
              <span className="font-label-md text-label-md text-on-surface">Apply Coupon</span>
            </button>
            <button 
              onClick={() => trackEvent('exit_intent')}
              className="bg-surface-container-lowest border border-outline-variant p-4 flex flex-col items-start gap-stack-sm transition-all duration-200 hover:bg-surface-container-low active:scale-95 shadow-sm group">
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="exit_to_app">exit_to_app</span>
              <span className="font-label-md text-label-md text-on-surface">Trigger Exit Intent</span>
            </button>
          </div>
        </section>

        {/* Live Engine Section */}
        <section className="space-y-stack-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Live Engine</h2>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></div>
              <span className="text-label-sm font-label-sm text-on-surface-variant">Active Stream</span>
            </div>
          </div>

          {/* Persona Card */}
          <div className="bg-surface-container-lowest border border-outline-variant p-gutter shadow-sm space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">Identified Segment</h3>
                {isProcessing ? (
                  <div className="h-6 w-32 animate-pulse bg-surface-container-highest rounded-full"></div>
                ) : (
                  <div className="font-label-md text-label-md font-bold text-primary">
                    {shopperState?.persona?.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
                  </div>
                )}
              </div>
              <div className="text-right">
                <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">Confidence Score</h3>
                <div className="flex items-center gap-2">
                  {isProcessing ? (
                    <div className="h-7 w-12 animate-pulse bg-surface-container-highest rounded ml-auto"></div>
                  ) : (
                    <div className="font-label-md text-label-md font-bold text-primary ml-auto">
                      {shopperState?.confidence ? `${shopperState.confidence}%` : '0%'}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ease-out ${isProcessing ? 'bg-surface-container-highest' : 'bg-secondary'}`}
                style={{ width: `${shopperState?.confidence || 0}%` }}></div>
            </div>

            <div className="pt-2">
              <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-2">Recommended Nudge</h3>
              <div className="bg-surface-container min-h-[3rem] flex items-center px-4 py-2 border-l-4 border-primary">
                {isProcessing ? (
                  <div className="h-4 w-full animate-pulse bg-surface-variant rounded"></div>
                ) : (
                  <div>
                    <div className="font-label-md font-bold text-primary">
                      {shopperState?.recommendedNudge?.copy || 'No action recommended'}
                    </div>
                    {shopperState?.recommendedNudge?.reasoning && (
                      <div className="text-body-md text-sm text-on-surface-variant mt-1">
                        {shopperState.recommendedNudge.reasoning}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            {!isProcessing && shopperState?.evidence && shopperState.evidence.length > 0 && (
              <div className="pt-2">
                <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-2">Evidence</h3>
                <ul className="text-sm text-on-surface-variant list-disc pl-4 space-y-1">
                  {shopperState.evidence.map((ev, i) => <li key={i}>{ev}</li>)}
                </ul>
              </div>
            )}
          </div>

          {/* Event Feed */}
          <div className="bg-surface-container-lowest border border-outline-variant p-gutter shadow-sm">
            <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-6">Real-time Event Feed</h3>
            <div className="space-y-6 relative">
              <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-outline-variant opacity-30"></div>
              
              {events.length === 0 ? (
                <p className="text-sm text-on-surface-variant italic pl-6">Waiting for events...</p>
              ) : (
                [...events].reverse().map((event, index) => (
                  <div key={event.id} className="timeline-item flex gap-4 relative">
                    <div className="timeline-line shrink-0 w-4 flex justify-center pt-1.5">
                      <div className={`w-3 h-3 rounded-full border-2 border-surface-container-lowest z-10 ${index === 0 ? 'bg-primary' : 'bg-outline-variant'}`}></div>
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className={`font-label-md text-label-md ${index === 0 ? 'text-primary' : 'text-on-surface'}`}>
                          {event.eventType.toUpperCase().replace(/_/g, ' ')}
                        </span>
                        <span className="text-label-sm font-label-sm text-on-surface-variant">
                          {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-body-md text-on-surface-variant text-sm">
                        Product: {event.metadata?.product?.name || 'Unknown'} (${event.metadata?.product?.price})<br/>
                        SKU: {event.metadata?.product?.sku || 'Unknown'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer Component */}
      <footer className="bg-surface-dim dark:bg-surface-container-low w-full bottom-0 border-t border-outline-variant mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center py-6 px-gutter max-w-container-max mx-auto gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-label-md text-label-md font-medium text-secondary dark:text-on-secondary-container">© 2024 Personalize AI Engine.</span>
            <span className="font-label-sm text-label-sm opacity-80 text-secondary">Precision &amp; Flow Protocol.</span>
          </div>
          <nav className="flex gap-stack-md">
            <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Documentation</a>
            <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">API Status</a>
            <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Support</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

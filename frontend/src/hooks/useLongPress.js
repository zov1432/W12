import { useCallback, useRef } from 'react';

const useLongPress = (onLongPress, onShortPress, delay = 500) => {
  const timeout = useRef();
  const preventClick = useRef(false);
  const isPointerDown = useRef(false);
  const touchStarted = useRef(false);

  const start = useCallback((event) => {
    console.log('🔄 Long press start detected:', event.type);
    
    // Prevenir comportamiento por defecto de manera explícita (React 19 compatible)
    if (event.preventDefault) {
      event.preventDefault();
    }
    if (event.stopPropagation) {
      event.stopPropagation();
    }
    
    // Evitar múltiples inicios simultáneos (touch + mouse en React 19)
    if (event.type === 'touchstart') {
      touchStarted.current = true;
    } else if (event.type === 'mousedown' && touchStarted.current) {
      // Si ya hubo touchstart, ignorar mousedown para evitar duplicados
      console.log('🚫 Ignoring mousedown after touchstart');
      return;
    }
    
    // Limpiar timeout previo
    if (timeout.current) {
      clearTimeout(timeout.current);
    }

    preventClick.current = false;
    isPointerDown.current = true;

    timeout.current = setTimeout(() => {
      if (isPointerDown.current) {
        console.log('🎯 Long press detected - calling onLongPress');
        onLongPress(event);
        preventClick.current = true;
      }
    }, delay);
  }, [onLongPress, delay]);

  const clear = useCallback((event) => {
    console.log('🔄 Long press clear detected:', event.type);
    
    isPointerDown.current = false;
    
    // Reset touchStarted después de un breve delay para evitar conflictos
    if (event.type === 'touchend' || event.type === 'touchcancel') {
      setTimeout(() => {
        touchStarted.current = false;
      }, 100);
    }
    
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }

    // Si no fue un long press y hay callback para short press
    if (!preventClick.current && onShortPress && event.type !== 'mouseleave') {
      console.log('👆 Short press detected - calling onShortPress');
      onShortPress(event);
    }

    // Reset del flag
    setTimeout(() => {
      preventClick.current = false;
    }, 100);
  }, [onShortPress]);

  const cancel = useCallback((event) => {
    console.log('❌ Long press cancelled:', event?.type);
    
    isPointerDown.current = false;
    touchStarted.current = false;
    
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }
    preventClick.current = false;
  }, []);

  // Implementación con pointer events como fallback para mejor compatibilidad React 19
  const handlePointerDown = useCallback((event) => {
    console.log('🎯 Pointer down detected');
    start(event);
  }, [start]);

  const handlePointerUp = useCallback((event) => {
    console.log('🎯 Pointer up detected');
    clear(event);
  }, [clear]);

  const handlePointerCancel = useCallback((event) => {
    console.log('🎯 Pointer cancel detected');
    cancel(event);
  }, [cancel]);

  return {
    // Eventos principales
    onMouseDown: start,
    onMouseUp: clear,
    onMouseLeave: cancel,
    onTouchStart: start,
    onTouchEnd: clear,
    onTouchCancel: cancel,
    
    // Pointer events como fallback para React 19
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancel,
    onPointerLeave: cancel,
    
    onClick: (event) => {
      if (preventClick.current) {
        console.log('🚫 Preventing click after long press');
        if (event.preventDefault) {
          event.preventDefault();
        }
        if (event.stopPropagation) {
          event.stopPropagation();
        }
      }
    }
  };
};

export default useLongPress;
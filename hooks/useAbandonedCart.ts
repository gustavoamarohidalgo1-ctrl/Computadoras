import { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext';
import { schedulePushNotification } from '../utils/notifications';

export const useAbandonedCart = () => {
  const { items, itemCount } = useCart();
  const timerRef = useRef<any>(null);

  useEffect(() => {
    // Clear previous timer whenever cart changes
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Only start timer if there are items in the cart
    if (itemCount > 0) {
      timerRef.current = setTimeout(() => {
        schedulePushNotification(
          "🛒 ¡Tu carrito te extraña!",
          `Tienes ${itemCount} productos esperando. ¡Completa tu compra ahora!`,
          1
        );
      }, 600000); // 10 minutes
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [items, itemCount]);
};

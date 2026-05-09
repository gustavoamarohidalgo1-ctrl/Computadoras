import i18next, { use as i18nUse } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

const resources = {
  es: {
    translation: {
      "login_title": "VentaDeComputadoras",
      "login_subtitle": "Ingresa a tu cuenta",
      "username": "Usuario",
      "password": "Contraseña",
      "login_btn": "Iniciar Sesión",
      "login_error": "Por favor ingresa un usuario y contraseña.",
      "auth_failed": "No se pudo verificar tu identidad.",
      "catalog": "Catálogo",
      "search_placeholder": "Buscar computadoras...",
      "profile": "Mi Perfil",
      "profile_updated": "Perfil actualizado correctamente.",
      "logout": "Cerrar Sesión",
      "cart_empty": "Tu carrito está vacío",
      "cart_added": "se añadió al carrito.",
      "cart_continue": "Seguir comprando",
      "cart_go": "Ir al carrito",
      "cart_total": "Total:",
      "checkout": "Proceder al Pago",
      "checkout_confirm": "¿Deseas pagar el total de ",
      "checkout_success": "Tu compra se ha procesado de manera segura.",
      "checkout_error": "Ocurrió un problema procesando el pago.",
      "card_error_fields": "Por favor, llena todos los campos de la tarjeta.",
      "card_error_invalid": "El número de tarjeta de crédito no es válido.",
      "add_cart": "Añadir al Carrito",
      "description": "Descripción",
      "settings": "Ajustes",
      "theme": "Tema",
      "language": "Idioma",
      "admin_no_orders": "No hay pedidos para exportar.",
      "admin_export_error": "No se pudo generar el archivo CSV.",
      "pdf_error": "No se pudo generar el recibo PDF.",
      "qr_not_found": "Producto no encontrado en el catálogo.",
      "share_unavailable": "Compartir no está disponible en este dispositivo",
      "diagnostic": "Diagnóstico Nexus",
      "hardware_scan": "Escaneando hardware...",
      "blue_light": "Filtro Luz Azul",
      "nfc_sim": "Simular Pago NFC",
      "success": "Éxito",
      "error": "Error",
      "notice": "Aviso"
    }
  },
  en: {
    translation: {
      "login_title": "PC Store",
      "login_subtitle": "Log in to your account",
      "username": "Username",
      "password": "Password",
      "login_btn": "Login",
      "login_error": "Please enter a username and password.",
      "auth_failed": "Could not verify your identity.",
      "catalog": "Catalog",
      "search_placeholder": "Search computers...",
      "profile": "My Profile",
      "profile_updated": "Profile updated successfully.",
      "logout": "Logout",
      "cart_empty": "Your cart is empty",
      "cart_added": "was added to the cart.",
      "cart_continue": "Continue shopping",
      "cart_go": "Go to cart",
      "cart_total": "Total:",
      "checkout": "Proceed to Checkout",
      "checkout_confirm": "Do you want to pay a total of ",
      "checkout_success": "Your purchase has been processed securely.",
      "checkout_error": "A problem occurred processing the payment.",
      "card_error_fields": "Please fill in all card fields.",
      "card_error_invalid": "The credit card number is invalid.",
      "add_cart": "Add to Cart",
      "description": "Description",
      "settings": "Settings",
      "theme": "Theme",
      "language": "Language",
      "admin_no_orders": "No orders to export.",
      "admin_export_error": "Could not generate CSV file.",
      "pdf_error": "Could not generate PDF receipt.",
      "qr_not_found": "Product not found in catalog.",
      "share_unavailable": "Sharing is not available on this device",
      "diagnostic": "Nexus Diagnostic",
      "hardware_scan": "Scanning hardware...",
      "blue_light": "Blue Light Filter",
      "nfc_sim": "Simulate NFC Payment",
      "success": "Success",
      "error": "Error",
      "notice": "Notice"
    }
  }
};

const deviceLanguage = getLocales()[0]?.languageCode || 'es';

i18nUse(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    resources,
    lng: deviceLanguage.startsWith('en') ? 'en' : 'es',
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18next;

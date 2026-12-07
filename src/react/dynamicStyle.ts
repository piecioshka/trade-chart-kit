/** A stylesheet whose text changes at runtime, so a measured place stays out of inline styles. */
export interface DynamicStyle {
  set(css: string): void;
}

/**
 * A constructed stylesheet adopted by the document. Without adoptable stylesheets (a server,
 * an old browser or a test DOM) it does nothing.
 */
export function createDynamicStyle(): DynamicStyle {
  const supported =
    typeof document !== 'undefined' &&
    typeof CSSStyleSheet !== 'undefined' &&
    Array.isArray(document.adoptedStyleSheets);
  if (!supported) return { set: () => undefined };
  // Adopted with its first rule, so a sheet made and dropped (StrictMode) leaves nothing.
  const sheet = new CSSStyleSheet();
  return {
    set: (css) => {
      sheet.replaceSync(css);
      // An empty sheet is dropped, so a gone chart leaves nothing behind.
      if (css === '')
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
          (adopted) => adopted !== sheet,
        );
      else if (!document.adoptedStyleSheets.includes(sheet))
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    },
  };
}

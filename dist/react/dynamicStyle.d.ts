/** A stylesheet whose text changes at runtime, so a measured place stays out of inline styles. */
export interface DynamicStyle {
    set(css: string): void;
}
/**
 * A constructed stylesheet adopted by the document. Without adoptable stylesheets (a server,
 * an old browser or a test DOM) it does nothing.
 */
export declare function createDynamicStyle(): DynamicStyle;

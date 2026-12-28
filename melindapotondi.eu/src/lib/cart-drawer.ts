import { createContext } from 'svelte';

/** Set by the root layout, so any component can open the cart drawer. */
export const [getCartDrawer, setCartDrawer] = createContext<{ open: () => void }>();

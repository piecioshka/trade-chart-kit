// The bundle entry: it adds the stylesheet, which Vite emits as `dist/style.css`. The type
// entry stays `src/index.ts`, so `dist/index.d.ts` imports no CSS.
import './styles.css';

export * from './index';

import { createRoot } from 'react-dom/client';
import { VERSION } from '../src/index';

const container = document.getElementById('root');

if (container) {
  createRoot(container).render(
    <main>
      <h1>trade-chart-kit demo</h1>
      <p>Version {VERSION}</p>
    </main>,
  );
}

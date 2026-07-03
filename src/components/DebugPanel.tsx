import { FC, useEffect, useState } from 'react';

interface Props {
  onClose: () => void;
  onReset: () => void;
  onPromoteCurrent: () => void;
}

// Диагностика высот вьюпорта — для отладки «пустой полосы снизу» на устройствах,
// где layout-вьюпорт короче физического экрана (напр. iPhone 17 Air standalone).
function readViewportInfo(): string[] {
  const lines: string[] = [];
  try {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:0;left:0;height:100dvh;width:0;visibility:hidden;pointer-events:none';
    const el2 = document.createElement('div');
    el2.style.cssText = 'position:fixed;top:0;left:0;height:100lvh;width:0;visibility:hidden;pointer-events:none';
    const el3 = document.createElement('div');
    el3.style.cssText = 'position:fixed;top:0;left:0;bottom:0;width:0;visibility:hidden;pointer-events:none';
    document.body.append(el, el2, el3);
    const cs = getComputedStyle(document.documentElement);
    lines.push(`standalone: ${window.matchMedia('(display-mode: standalone)').matches}`);
    lines.push(`screen.height: ${screen.height} (${window.devicePixelRatio}x)`);
    lines.push(`innerHeight: ${window.innerHeight}`);
    lines.push(`visualViewport.h: ${window.visualViewport ? Math.round(window.visualViewport.height) : 'n/a'} (offsetTop ${window.visualViewport ? Math.round(window.visualViewport.offsetTop) : '-'})`);
    lines.push(`100dvh: ${el.getBoundingClientRect().height}`);
    lines.push(`100lvh: ${el2.getBoundingClientRect().height}`);
    lines.push(`fixed top/bottom: ${Math.round(el3.getBoundingClientRect().height)}`);
    lines.push(`safe-top/bottom: ${cs.getPropertyValue('--safe-top').trim() || '0'} / ${cs.getPropertyValue('--safe-bottom').trim() || '0'}`);
    lines.push(`--app-h: ${document.documentElement.style.getPropertyValue('--app-h') || '(unset)'}`);
    const app = document.querySelector('.app');
    if (app) {
      const r = app.getBoundingClientRect();
      lines.push(`.app rect: top ${Math.round(r.top)}, bottom ${Math.round(r.bottom)}, h ${Math.round(r.height)}`);
    }
    el.remove(); el2.remove(); el3.remove();
  } catch (e) {
    lines.push(`error: ${String(e)}`);
  }
  return lines;
}

const DebugPanel: FC<Props> = ({ onClose, onReset, onPromoteCurrent }) => {
  const [info, setInfo] = useState<string[]>([]);
  useEffect(() => { setInfo(readViewportInfo()); }, []);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="debug-panel" onClick={e => e.stopPropagation()}>
        <div className="debug-title">// DEBUG MODE</div>
        <div className="debug-grid">
          <button className="debug-btn accent" onClick={onPromoteCurrent}>текущую → lvl 4</button>
          <button className="debug-btn danger" onClick={onReset}>сбросить прогресс</button>
        </div>
        <div className="debug-viewport">
          {info.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      </div>
    </div>
  );
};

export default DebugPanel;

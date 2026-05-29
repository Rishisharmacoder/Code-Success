import { createRoot } from 'react-dom/client';
import LiquidEther from './LiquidEther';

export function initLiquidEther() {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;';
  document.body.prepend(container);

  const root = createRoot(container);
  root.render(
    <LiquidEther
      colors={['#5227FF', '#FF9FFC', '#B497CF']}
      mouseForce={20}
      cursorSize={100}
      resolution={0.5}
      isViscous={false}
      autoDemo={true}
      autoSpeed={0.5}
      autoIntensity={2.2}
      takeoverDuration={0.25}
      autoResumeDelay={3000}
      autoRampDuration={0.6}
    />
  );
}

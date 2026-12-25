import 'react';

// Lets style={{ '--c': ... }} carry the CSS variables that ui.css reads.
declare module 'react' {
  interface CSSProperties { [name: `--${string}`]: string | number | undefined }
}

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 180, className = '' }) => {
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, {
      type: 'svg',
      width: size,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((svg) => {
        if (!cancelled) {
          setSvgMarkup(svg);
          setError(false);
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (error) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-white text-slate-700 text-xs p-4 text-center ${className}`}
        style={{ width: size, height: size }}
      >
        QR unavailable
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl bg-white p-3 inline-flex items-center justify-center shadow-sm ${className}`}
      style={{ width: size + 24, height: size + 24 }}
      aria-label={`QR code for ${value}`}
    >
      {svgMarkup ? (
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`}
          alt={`QR code for ${value}`}
          width={size}
          height={size}
          className="block"
        />
      ) : (
        <div className="animate-pulse bg-slate-200 rounded-lg" style={{ width: size, height: size }} />
      )}
    </div>
  );
};

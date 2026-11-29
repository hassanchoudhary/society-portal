// Society ka logo: plots ka chhota sa grid
export default function PlotMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="7" fill="#E7C46A" />
      <rect x="6" y="6" width="9" height="9" rx="1.5" fill="#173D29" />
      <rect x="17" y="6" width="9" height="9" rx="1.5" fill="#173D29" opacity=".55" />
      <rect x="6" y="17" width="9" height="9" rx="1.5" fill="#173D29" opacity=".55" />
      <rect x="17" y="17" width="9" height="9" rx="1.5" fill="#173D29" />
    </svg>
  );
}

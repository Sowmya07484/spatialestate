export default function SpatialEstateLogo({ size = 38, className = '' }) {
  return <span className={`se-logo ${className}`.trim()} role="img" aria-label="SpatialEstate">
    <svg className="se-logo-symbol" width={size} height={size} viewBox="0 0 48 48" role="img" aria-hidden="true">
      <path className="se-pin-outline" d="M24 4.25c-8.65 0-15.65 6.87-15.65 15.36 0 11.12 15.65 24.14 15.65 24.14s15.65-13.02 15.65-24.14C39.65 11.12 32.65 4.25 24 4.25Z"/>
      <path className="se-folded-grid" d="m15.8 17.05 5.35-2.3 6.05 2.7 5-2.2v11.1l-5 2.25-6.05-2.65-5.35 2.3Z"/>
      <path className="se-fold-lines" d="m21.15 14.75.1 13.2m5.95-10.5.1 13.15"/>
      <circle className="se-location-cutout" cx="24" cy="21.65" r="3.3"/>
      <circle className="se-location-core" cx="24" cy="21.65" r="1.05"/>
    </svg>
    <span className="se-wordmark"><span>Spatial</span><strong>Estate</strong></span>
  </span>
}

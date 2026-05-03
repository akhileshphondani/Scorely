export default function SportBadge({ sport }) {
  const config = {
    f1:         { label: 'Formula 1',  className: 'text-red-500' },
    nba:        { label: 'Basketball', className: 'text-orange-500' },
    basketball: { label: 'Basketball', className: 'text-orange-500' },
    cricket:    { label: 'Cricket',    className: 'text-green-500' },
    ipl:        { label: 'IPL 2025',   className: 'text-orange-400' },
    tennis:     { label: 'Tennis',     className: 'text-yellow-500' },
    chess:      { label: 'Chess',      className: 'text-purple-400' },
  };

  const { label, className } = config[sport?.toLowerCase()] || {
    label: sport,
    className: 'text-brand-accent',
  };

  return (
    <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${className}`}>
      {label}
    </span>
  );
}

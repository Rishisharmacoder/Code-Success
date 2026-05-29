import Icon from "./Icon";

export default function StitchFilterSelect({ value, onChange, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={onChange}
        className="appearance-none bg-panel border border-outline-variant text-on-surface font-body-md rounded py-2 pl-3 pr-8 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
      >
        {children}
      </select>
      <Icon
        name="expand_more"
        size={18}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
      />
    </div>
  );
}

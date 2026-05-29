import Icon from "./Icon";

export default function Loading({ fullScreen = false, label = "Loading..." }) {
  const inner = (
    <div className="flex flex-col items-center gap-3 text-on-surface-variant">
      <Icon name="progress_activity" className="text-primary animate-spin" size={36} />
      <p className="text-body-md">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">{inner}</div>
    );
  }
  return <div className="flex justify-center py-16">{inner}</div>;
}

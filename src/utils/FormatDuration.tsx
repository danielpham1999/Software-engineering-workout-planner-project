export function FormatDuration(minutes: number): string {
  if(!Number.isFinite(minutes) || minutes < 0) return "0m";
  
  const hrs = Math.floor(minutes / 60)
  const mins = Math.floor(minutes % 60)

  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}

export default function MenuSkeleton() {
  return <div className="skeleton-wrap">{Array.from({ length: 5 }).map((_, i) => <div className="skeleton-card" key={i}><div className="skeleton image" /><div className="skeleton-lines"><div className="skeleton short" /><div className="skeleton long" /><div className="skeleton medium" /></div></div>)}</div>
}
